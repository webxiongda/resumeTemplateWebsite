import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  guestbookSchema,
  contactSchema,
  chatSchema,
} from "../lib/validation.ts";

/** 取首个校验失败文案；成功返回 null。 */
const firstError = (schema, input) => {
  const result = schema.safeParse(input);
  return result.success ? null : result.error.issues[0].message;
};

describe("lib/validation · guestbookSchema", () => {
  test("合法输入通过且字符串被 trim", () => {
    const result = guestbookSchema.safeParse({ name: "  A  ", message: "  hi  " });
    assert.equal(result.success, true);
    assert.deepEqual(result.data, { name: "A", message: "hi" });
  });

  test("空昵称 / 超长昵称返回对应文案", () => {
    assert.equal(firstError(guestbookSchema, { name: "  ", message: "x" }), "请填写昵称");
    assert.equal(
      firstError(guestbookSchema, { name: "x".repeat(41), message: "x" }),
      "昵称过长",
    );
  });

  test("空留言 / 超长留言返回对应文案", () => {
    assert.equal(firstError(guestbookSchema, { name: "A", message: "" }), "请填写留言");
    assert.equal(
      firstError(guestbookSchema, { name: "A", message: "x".repeat(501) }),
      "留言过长",
    );
  });

  test("边界 40 / 500 通过，41 / 501 拒绝", () => {
    assert.equal(
      guestbookSchema.safeParse({ name: "x".repeat(40), message: "x".repeat(500) }).success,
      true,
    );
    assert.equal(
      guestbookSchema.safeParse({ name: "x".repeat(41), message: "x" }).success,
      false,
    );
    assert.equal(
      guestbookSchema.safeParse({ name: "A", message: "x".repeat(501) }).success,
      false,
    );
  });
});

describe("lib/validation · contactSchema", () => {
  test("合法输入通过", () => {
    const result = contactSchema.safeParse({
      name: "招聘方",
      email: "hr@example.com",
      message: "想聊聊机会",
    });
    assert.equal(result.success, true);
    assert.equal(result.data.email, "hr@example.com");
  });

  test("非法邮箱与空内容分别返回对应文案", () => {
    assert.equal(
      firstError(contactSchema, { name: "A", email: "not-an-email", message: "x" }),
      "请填写有效邮箱",
    );
    assert.equal(
      firstError(contactSchema, { name: "A", email: "a@b.com", message: "" }),
      "请填写留言内容",
    );
  });

  test("姓名 / 留言超长拒绝，空姓名拒绝", () => {
    assert.equal(
      contactSchema.safeParse({
        name: "x".repeat(41),
        email: "a@b.com",
        message: "x",
      }).success,
      false,
    );
    assert.equal(
      contactSchema.safeParse({
        name: "A",
        email: "a@b.com",
        message: "x".repeat(1001),
      }).success,
      false,
    );
    assert.equal(
      firstError(contactSchema, { name: " ", email: "a@b.com", message: "x" }),
      "请填写姓名",
    );
  });
});

describe("lib/validation · chatSchema", () => {
  test("合法消息通过并 trim", () => {
    const result = chatSchema.safeParse({ message: "  他会鸿蒙吗  " });
    assert.equal(result.success, true);
    assert.equal(result.data.message, "他会鸿蒙吗");
  });

  test("空消息 / 超长消息拒绝", () => {
    assert.equal(chatSchema.safeParse({ message: "  " }).success, false);
    assert.equal(chatSchema.safeParse({ message: "x".repeat(501) }).success, false);
    assert.equal(chatSchema.safeParse({ message: "x".repeat(500) }).success, true);
  });
});
