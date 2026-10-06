import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { compareSync, hashSync } from 'bcrypt';
import crypto from 'node:crypto';
@Injectable()
export class securityServices {
  constructor(private readonly configService: ConfigService) {}
  globalHash(plainText: string) {
    return hashSync(plainText, 10).toString();
  }
  GlobalCompare(plainText: string, hashText: string) {
    return compareSync(plainText, hashText);
  }

  Globaldecrypt({ cipherText }: { cipherText: string }) {
    const [hexIv, cipher] = cipherText.split(':');

    const CipherIv = Buffer.from(hexIv, 'hex');
    const Cipher = crypto.createDecipheriv(
      this.configService.get<string>('ENCRYPTION_ALGORITM')!,
      this.configService.get<string>('ENCRYPTION_KEY')!,
      CipherIv,
    );
    let plainText = Cipher.update(cipher, 'hex', 'utf-8');
    plainText += Cipher.final('hex');
    return plainText;
  }

  Globalencrypt({ plainText }: { plainText: string }) {
    const CipherIv = crypto.randomBytes(
      Number(this.configService.get('CIPHER_IV_SIZE')),
    );
    const Cipher = crypto.createCipheriv(
      this.configService.get<string>('ENCRYPTION_ALGORITHM')!,
      this.configService.get<string>('ENCRYPTION_KEY')!,
      CipherIv,
    );
    let CipherText = Cipher.update(plainText, 'utf-8', 'hex');
    CipherText += Cipher.final('hex');
    return CipherIv + ':' + CipherText;
  }
}
