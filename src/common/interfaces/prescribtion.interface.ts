import { Appointment } from "../../database/models/appointments.model.js";
import { Doctor } from "../../database/models/doctor.model.js";
import { Users } from "../../database/models/users.model.js";

export interface IPrescribtion {
    id?:string;
    doctorId:string;
    doctor:Doctor;
    userId : string;
    user:Users
    appointmentId:string;
    appointment:Appointment
    presecribtion_url:string
}