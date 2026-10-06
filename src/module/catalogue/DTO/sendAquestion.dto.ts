import { userGenderEnum } from "../../../common/enum/user.Role.enum.js";
import { question } from "../../../common/interfaces/question.interface.js";
import { Specialty } from "../../../database/models/specialty.model.js";
import { Users } from "../../../database/models/users.model.js";

export class sendAquestionDTO {
age?: number;
concern?: string;
gender?: userGenderEnum;
medical_symptons?: string;
specialityId?: string;
userId?: string;
}