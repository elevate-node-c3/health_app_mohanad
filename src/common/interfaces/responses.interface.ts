import { IChat } from './chat.interface.js';

export interface IResponse {
    id?:string;
    chat:IChat;
    chatId:string;
    responseMessage:string;
    timestamp:Date;
 }