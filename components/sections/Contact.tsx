"use client";

import { Reveal } from "@/components/effects/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLanguage } from "@/components/providers/LanguageProvider";

/** 11 位手机号按 3-4-4 分组显示（176 7172 4747），其余格式原样返回；拨号链接始终用原始号码。 */
function formatPhone(phone: string) {
  return /^\d{11}$/.test(phone) ? phone.replace(/^(\d{3})(\d{4})(\d{4})$/, "$1 $2 $3") : phone;
}

/**
 * 联系：只放邮箱与电话两项。邮箱是 mailto 链接（点开直接写信，主题已预填），电话是 tel 链接（手机上点按即拨）。
 * 不经过表单与后端，访客的来信直接进收件箱。
 */
export function Contact() {
  const { resume, t } = useLanguage();
  const { email, phone } = resume.profile;
  const subject = encodeURIComponent(t("你好，来自你的个人履历站", "Hello from your website"));

  return (
    <section id="contact" className="page-wrap section">
      <SectionHeader
        index="06"
        label={t("联系", "Contact")}
        title={t("期待与你聊聊", "Let's talk")}
        lede={t(
          "工作机会、项目合作或技术交流，欢迎直接发邮件或打电话。",
          "For job opportunities, collaborations, or a technical conversation, email or call me directly.",
        )}
      />

      <Reveal>
        <dl className="contact-grid">
          <div>
            <dt className="contact-label">{t("邮箱", "Email")}</dt>
            <dd>
              <a href={`mailto:${email}?subject=${subject}`} className="contact-value ink-link">
                {email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="contact-label">{t("电话", "Phone")}</dt>
            <dd>
              <a href={`tel:${phone}`} className="contact-value tabular ink-link">
                {formatPhone(phone)}
              </a>
            </dd>
          </div>
        </dl>
      </Reveal>
    </section>
  );
}
