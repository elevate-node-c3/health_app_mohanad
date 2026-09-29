import { IUser } from '../../../common/interfaces/user.interface.js';
import { tokenDecode } from '../../../common/types/tokenDecode.js';

export class refreshToken {
  user: IUser;
  decoded: tokenDecode;
}
