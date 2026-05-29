import { z } from 'zod';

// Password (Regex)
const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[\W]).{8,}$/;


export const registerSchema = z.object({
  name: z.string()
    .min(3, { message: "Name must be at least 3 characters long" })
    .max(30, { message: "Name cannot exceed 30 characters" }),

  email: z.string()
    .email({ message: "Invalid email address format" }),

  password: z.string()
    .regex(passwordRegex, {
      message: "Password must be at least 8 characters, include uppercase, lowercase, a number, and a special character."
    }),

  mobile: z.string()
    .length(10, { message: "Mobile number must be exactly 10 digits" })
    .optional() 
});


export const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email format" }),
  password: z.string().min(1, { message: "Password is required" })
});
