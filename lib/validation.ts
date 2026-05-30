import { z } from "zod";

export const guestbookSchema = z.object({
  name: z.string().trim().min(1, "请填写昵称").max(40, "昵称过长"),
  message: z.string().trim().min(1, "请填写留言").max(500, "留言过长"),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1, "请填写姓名").max(40),
  email: z.string().trim().email("请填写有效邮箱"),
  message: z.string().trim().min(1, "请填写留言内容").max(1000),
});

export const chatSchema = z.object({
  message: z.string().trim().min(1).max(500),
});
