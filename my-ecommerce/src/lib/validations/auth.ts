import {z} from 'zod';

export const registerSchema = z.object({
    name:z.string().min(3,"name must be atleast 3 characters"),
    email:z.email("Please enter a valid email address"),
    password:z.string().min(6,"password must be atleast 6 characters")

})


export const loginSchema = z.object({
  email: z.email("Please enter a valid email address"),

  password: z
    .string()
    .min(6, "Password must be at least 6 characters"),
});
