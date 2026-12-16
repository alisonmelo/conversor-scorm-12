(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ZipBuilder = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const textEncoder = new TextEncoder();

  const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i += 1) {
      let c = i;
      for (let k = 0; k < 8; k += 1) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function normalizeZipPath(pathStr) {
    return String(pathStr || "")
      .replace(/\\/g, "/")
      .replace(/^(\.\/|\/)+/, "")
      .replace(/\/+/g, "/");
  }

  function toUint8Array(data) {
    if (data instanceof Uint8Array) return data;
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    if (ArrayBuffer.isView(data)) {
      return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    }
    return textEncoder.encode(String(data ?? ""));
  }

  function encodeDosDateTime(dateInput) {
    const d = dateInput instanceof Date ? dateInput : new Date();
    const year = Math.max(1980, d.getFullYear());
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const hours = d.getHours();
    const minutes = d.getMinutes();
    const seconds = Math.floor(d.getSeconds() / 2);

    const dosTime = (hours << 11) | (minutes << 5) | seconds;
    const dosDate = ((year - 1980) << 9) | (month << 5) | day;
    return { dosTime: dosTime & 0xffff, dosDate: dosDate & 0xffff };
  }

  async function deflateRaw(bytes) {
    if (typeof CompressionStream !== "function" || bytes.length < 64) {
      return null;
    }
    try {
      const cs = new CompressionStream("deflate-raw");
      const writer = cs.writable.getWriter();
      const writePromise = writer.write(bytes).then(() => writer.close());
      const reader = cs.readable.getReader();
      const chunks = [];
      let total = 0;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        chunks.push(value);
        total += value.length;
      }
      await writePromise;

      if (total >= bytes.length) {
        return null;
      }

      const out = new Uint8Array(total);
      let offset = 0;
      for (const chunk of chunks) {
        out.set(chunk, offset);
        offset += chunk.length;
      }
      return out;
    } catch (_) {
      return null;
    }
  }

  async function buildZip(entries) {
    const { dosTime, dosDate } = encodeDosDateTime(new Date());
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const cleanName = normalizeZipPath(entry.path);
      if (!cleanName) continue;

      const nameBytes = textEncoder.encode(cleanName);
      const rawBytes = toUint8Array(entry.data);
      const crc = crc32(rawBytes);

      const compressed = await deflateRaw(rawBytes);
      const useDeflate = compressed !== null;
      const payload = useDeflate ? compressed : rawBytes;
      const method = useDeflate ? 8 : 0;

      // Local File Header (30 bytes + filename)
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lView = new DataView(localHeader.buffer);
      lView.setUint32(0, 0x04034b50, true);
      lView.setUint16(4, 20, true); // version needed 2.0
      lView.setUint16(6, 0x0800, true); // UTF-8 filename flag
      lView.setUint16(8, method, true);
      lView.setUint16(10, dosTime, true);
      lView.setUint16(12, dosDate, true);
      lView.setUint32(14, crc, true);
      lView.setUint32(18, payload.length, true);
      lView.setUint32(22, rawBytes.length, true);
      lView.setUint16(26, nameBytes.length, true);
      lView.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      // Central Directory Header (46 bytes + filename)
      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cView = new DataView(centralHeader.buffer);
      cView.setUint32(0, 0x02014b50, true);
      cView.setUint16(4, 20, true); // version made by
      cView.setUint16(6, 20, true); // version needed
      cView.setUint16(8, 0x0800, true); // UTF-8 filename flag
      cView.setUint16(10, method, true);
      cView.setUint16(12, dosTime, true);
      cView.setUint16(14, dosDate, true);
      cView.setUint32(16, crc, true);
      cView.setUint32(20, payload.length, true);
      cView.setUint32(24, rawBytes.length, true);
      cView.setUint16(28, nameBytes.length, true);
      cView.setUint16(30, 0, true); // extra length
      cView.setUint16(32, 0, true); // comment length
      cView.setUint16(34, 0, true); // disk number start
      cView.setUint16(36, 0, true); // internal attrs
      cView.setUint32(38, 0, true); // external attrs
      cView.setUint32(42, offset, true); // local header offset
      centralHeader.set(nameBytes, 46);

      localParts.push(localHeader, payload);
      centralParts.push(centralHeader);
      offset += localHeader.length + payload.length;
    }

    let centralSize = 0;
    for (const part of centralParts) {
      centralSize += part.length;
    }

    // End of Central Directory (22 bytes)
    const eocd = new Uint8Array(22);
    const eView = new DataView(eocd.buffer);
    eView.setUint32(0, 0x06054b50, true);
    eView.setUint16(4, 0, true);
    eView.setUint16(6, 0, true);
    eView.setUint16(8, centralParts.length, true);
    eView.setUint16(10, centralParts.length, true);
    eView.setUint32(12, centralSize, true);
    eView.setUint32(16, offset, true);
    eView.setUint16(20, 0, true);

    const totalSize = offset + centralSize + eocd.length;
    const archive = new Uint8Array(totalSize);
    let cursor = 0;

    for (const part of localParts) {
      archive.set(part, cursor);
      cursor += part.length;
    }
    for (const part of centralParts) {
      archive.set(part, cursor);
      cursor += part.length;
    }
    archive.set(eocd, cursor);

    return archive;
  }

  return {
    crc32,
    normalizeZipPath,
    buildZip,
  };
});
