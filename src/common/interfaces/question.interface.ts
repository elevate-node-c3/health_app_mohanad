import { Specialty } from "../../database/models/specialty.model.js";
import { Users } from "../../database/models/users.model.js";
import { userGenderEnum } from "../enum/user.Role.enum.js";

export interface question {
    id?:string;
    speciality:Specialty
    specialityId:string
    concern:string;
    medical_symptons:string;
    gender:userGenderEnum;
    age : number;
    userId :string
    user:Users
}