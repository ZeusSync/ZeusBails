/* Implementasi lokal Revinza: md5, hkdf, expandAppStateKeys, LTHashAntiTampering. */
import { createHash, createHmac } from 'crypto';

export const md5 = (buffer) => createHash('md5').update(buffer).digest();

export const hkdf = (buffer, length, { salt = Buffer.alloc(32), info = '' } = {}) => {
    const prk = createHmac('sha256', salt).update(buffer).digest();
    const infoBuf = Buffer.isBuffer(info) ? info : Buffer.from(info);
    const out = [];
    let prev = Buffer.alloc(0);
    let total = 0;
    for (let i = 1; total < length; i++) {
        prev = createHmac('sha256', prk).update(Buffer.concat([prev, infoBuf, Buffer.from([i])])).digest();
        out.push(prev);
        total += prev.length;
    }
    return Buffer.concat(out).subarray(0, length);
};

export const expandAppStateKeys = (keydata) => {
    const expanded = hkdf(keydata, 160, { info: 'WhatsApp Mutation Keys' });
    return {
        indexKey: expanded.subarray(0, 32),
        valueEncryptionKey: expanded.subarray(32, 64),
        valueMacKey: expanded.subarray(64, 96),
        snapshotMacKey: expanded.subarray(96, 128),
        patchMacKey: expanded.subarray(128, 160)
    };
};

export class LTHashAntiTampering {
    subtractThenAdd(hash, subBuffs, addBuffs) {
        const out = Buffer.from(hash);
        const apply = (buffs, sign) => {
            for (const buff of buffs) {
                const b = hkdf(Buffer.from(buff), out.length, { info: 'WhatsApp Patch Integrity' });
                for (let i = 0; i + 1 < out.length && i + 1 < b.length; i += 2) {
                    const val = (out.readUInt16LE(i) + sign * b.readUInt16LE(i)) & 0xffff;
                    out.writeUInt16LE(val, i);
                }
            }
        };
        apply(subBuffs, -1);
        apply(addBuffs, 1);
        return out;
    }
}
