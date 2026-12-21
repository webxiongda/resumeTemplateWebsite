package com.portfolio.service;

import org.junit.jupiter.api.Test;

import java.lang.reflect.Method;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * AI 提示词与演示答案必须来自真实简历（resume.json 由 content/resume.ts 导出），
 * 不允许出现编造的经历或公司。
 */
class ChatServiceResumeTest {

    private final ChatService service = new ChatService();

    private String invoke(String method, String arg) throws Exception {
        Method m = ChatService.class.getDeclaredMethod(method, String.class);
        m.setAccessible(true);
        return (String) m.invoke(service, arg);
    }

    private String prompt() throws Exception {
        Method m = ChatService.class.getDeclaredMethod("buildSystemPrompt");
        m.setAccessible(true);
        return (String) m.invoke(service);
    }

    @Test
    void systemPromptIsBuiltFromRealResume() throws Exception {
        String prompt = prompt();

        assertTrue(prompt.contains("熊阔彪"), "应包含真实姓名");
        assertTrue(prompt.contains("哈啰出行"), "应包含真实公司");
        assertTrue(prompt.contains("小哈换电"), "应包含真实项目");
        assertTrue(prompt.contains("鸿蒙"), "应包含真实技术栈");
        assertTrue(prompt.contains("8 年+"), "应包含真实经验年限");
        assertTrue(prompt.contains("痛点：") && prompt.contains("难点：") && prompt.contains("亮点："),
                "项目应按痛点 / 难点 / 亮点三段展开");
        assertTrue(prompt.contains("一键复刻的 AI Agent 开发机"), "应包含顶层 projects 里的项目");
        assertFalse(prompt.contains("【核心亮点】"), "六项亮点已并入项目，不应再单列");

        // 旧的虚构内容必须彻底消失
        assertFalse(prompt.contains("5+ years"), "不应保留虚构年限");
        assertFalse(prompt.contains("AWS"), "不应保留虚构云服务经历");
        assertFalse(prompt.contains("AI 智能招聘平台"), "不应保留虚构项目");
    }

    @Test
    void demoAnswersStayGroundedInResume() throws Exception {
        String harmony = invoke("demoAnswerFor", "他会鸿蒙开发吗？");
        assertTrue(harmony.contains("哈啰小哈换电"));
        assertFalse(harmony.contains("AWS"));

        String projects = invoke("demoAnswerFor", "他做过哪些项目？");
        assertTrue(projects.contains("小哈换电 C 端多端合一业务（哈啰出行）"), projects);
        assertTrue(projects.contains("一键复刻的 AI Agent 开发机（个人项目）"), projects);
        assertTrue(projects.contains("武汉市民热线平台（后台管理 + 市民端）（吉奥时空股份有限公司）"), projects);
        assertFalse(projects.contains("水利开发后台与年报系统"), "水利项目已不再单列");
        assertFalse(projects.contains("实时协作白板"), "不应出现虚构项目");
        assertFalse(projects.contains("白熊数字科技"), "已移除的独立开发经历不应出现");

        String ai = invoke("demoAnswerFor", "他做过哪些 AI 应用？");
        assertTrue(ai.contains("AI + Agent 研发工作流"), ai);
        assertFalse(ai.contains("reqflow"), "已移除的项目不应出现在演示答案里");

        String fallback = invoke("demoAnswerFor", "薪资期望多少？");
        assertTrue(fallback.contains("演示模式"));
    }
}
