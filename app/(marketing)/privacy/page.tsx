import type { Metadata } from "next";

import {
  LegalPage,
  LegalSection,
} from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Stratifyr collects, uses, and protects your personal and portfolio information.",
};

const updated = "3 December 2026";

const sections = [
  { id: "overview", title: "Overview" },
  { id: "information-you-provide", title: "Information you provide" },
  { id: "broker-information", title: "Broker information" },
  { id: "automatic-information", title: "Collected automatically" },
  { id: "how-we-use", title: "How we use information" },
  { id: "legal-grounds", title: "Legal grounds" },
  { id: "cookies", title: "Cookies" },
  { id: "sharing", title: "Sharing" },
  { id: "retention", title: "Retention" },
  { id: "security", title: "Security" },
  { id: "your-rights", title: "Your rights" },
  { id: "children", title: "Children" },
  { id: "transfers", title: "International transfers" },
  { id: "changes", title: "Changes" },
  { id: "contact", title: "Contact" },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="This policy explains what information Stratifyr collects, why we collect it, and the choices you have."
      updated={updated}
      sections={sections}
    >
      <LegalSection id="overview" title="Overview">
        <p>
          Stratifyr provides portfolio construction and analytics tools. To do
          that, we process account details, portfolio information, and technical
          data. This policy describes that processing for our website and the
          Service.
        </p>
        <p>
          Where we refer to personal data, we mean information that relates to
          an identified or identifiable individual. We handle personal data in
          line with applicable Indian law, including the Digital Personal Data
          Protection Act, 2023, and other laws that apply to us.
        </p>
      </LegalSection>

      <LegalSection id="information-you-provide" title="Information you provide">
        <ul>
          <li>
            <strong>Account details:</strong> name, email address, sign-in
            provider, and authentication information.
          </li>
          <li>
            <strong>Portfolio content:</strong> portfolio names, rules,
            holdings, transactions, notes, and preferences you enter.
          </li>
          <li>
            <strong>Communications:</strong> messages you send to support and
            feedback you give us.
          </li>
          <li>
            <strong>Billing details:</strong> if you subscribe to a paid plan,
            payment and invoicing information handled by our payment provider.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="broker-information" title="Broker information">
        <p>
          When you connect a broker account, we retrieve information needed to
          show your holdings and portfolios, such as account identifiers,
          positions, quantities, prices, and transaction history. The exact
          scope depends on the broker and the permissions you grant.
        </p>
        <p>
          We do not receive or store your broker password. Access is granted
          through the broker or an authorised integration and can be revoked
          through that provider or through your Stratifyr settings.
        </p>
      </LegalSection>

      <LegalSection id="automatic-information" title="Collected automatically">
        <p>When you use the Service, we may collect:</p>
        <ul>
          <li>
            device and browser information, operating system, and approximate
            location derived from your IP address;
          </li>
          <li>
            log data such as pages viewed, actions taken, timestamps, and
            error events;
          </li>
          <li>
            cookies and similar technologies used for authentication,
            preferences, security, and aggregate usage measurement.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="how-we-use" title="How we use information">
        <ul>
          <li>to create and secure your account and sign you in;</li>
          <li>to display portfolios, holdings, allocations, and analytics;</li>
          <li>to run backtests and apply the rules you define;</li>
          <li>to provide support and respond to your requests;</li>
          <li>
            to monitor reliability, fix errors, and improve the product;
          </li>
          <li>
            to detect fraud, abuse, and security incidents, and to enforce our
            terms;
          </li>
          <li>to comply with legal and regulatory obligations.</li>
        </ul>
        <p>
          We do not sell your personal data. We do not use your portfolio
          content to place trades for you.
        </p>
      </LegalSection>

      <LegalSection id="legal-grounds" title="Legal grounds">
        <p>
          We process personal data on one or more of the following grounds:
          your consent; the performance of our agreement with you; compliance
          with a legal obligation; and legitimate uses permitted by applicable
          law, such as security and product improvement.
        </p>
        <p>
          Where we rely on consent, you can withdraw it at any time. Withdrawal
          does not affect processing that already took place, and some features
          may stop working without the relevant data.
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="Cookies">
        <p>
          We use strictly necessary cookies to keep you signed in and to protect
          the Service. We may also use preference cookies, such as remembering
          your theme choice. If we introduce analytics or marketing cookies, we
          will provide appropriate notice and choices.
        </p>
        <p>
          You can control cookies through your browser, but disabling necessary
          cookies may prevent you from using the Service.
        </p>
      </LegalSection>

      <LegalSection id="sharing" title="Sharing">
        <p>We may share personal data with:</p>
        <ul>
          <li>
            <strong>Service providers</strong> that host infrastructure, send
            email, process payments, or provide support tools, under contracts
            that limit their use of the data;
          </li>
          <li>
            <strong>Broker and data partners</strong> when needed to retrieve
            account or market information you have asked us to show;
          </li>
          <li>
            <strong>Professional advisers and authorities</strong> where
            required by law, to protect rights and safety, or in connection with
            a corporate transaction;
          </li>
          <li>
            <strong>Other parties with your direction or consent.</strong>
          </li>
        </ul>
        <p>
          We require recipients to protect personal data and to use it only for
          the purposes for which it was shared.
        </p>
      </LegalSection>

      <LegalSection id="retention" title="Retention">
        <p>
          We keep personal data for as long as needed to provide the Service,
          meet legal and regulatory requirements, resolve disputes, and enforce
          agreements. When data is no longer needed, we delete or anonymise it.
          Some records may be kept longer where the law requires it.
        </p>
      </LegalSection>

      <LegalSection id="security" title="Security">
        <p>
          We use administrative, technical, and organisational measures designed
          to protect personal data, including access controls, encryption in
          transit, and monitoring. No method of transmission or storage is
          completely secure, so we cannot guarantee absolute security.
        </p>
        <p>
          If you believe your account has been compromised, contact us
          immediately at{" "}
          <a href="mailto:info@stratifyr.in">info@stratifyr.in</a>.
        </p>
      </LegalSection>

      <LegalSection id="your-rights" title="Your rights">
        <p>Subject to applicable law, you may have the right to:</p>
        <ul>
          <li>access a summary of the personal data we process about you;</li>
          <li>request correction of inaccurate or incomplete data;</li>
          <li>request deletion of data that is no longer needed;</li>
          <li>withdraw consent where processing is based on consent;</li>
          <li>
            nominate another person to exercise your rights in the event of
            death or incapacity; and
          </li>
          <li>raise a grievance with us or with the relevant authority.</li>
        </ul>
        <p>
          To exercise a right, email{" "}
          <a href="mailto:info@stratifyr.in">info@stratifyr.in</a>. We may need
          to verify your identity before acting on a request.
        </p>
      </LegalSection>

      <LegalSection id="children" title="Children">
        <p>
          The Service is not intended for anyone under 18. We do not knowingly
          collect personal data from children. If you believe a child has
          provided personal data, contact us and we will take appropriate steps
          to delete it.
        </p>
      </LegalSection>

      <LegalSection id="transfers" title="International transfers">
        <p>
          Our service providers may process data outside India. Where we
          transfer personal data internationally, we take steps required by
          applicable law to protect it, including contractual safeguards with
          providers.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="Changes">
        <p>
          We may update this policy to reflect changes in the Service or the
          law. We will post the updated policy with a new effective date and, for
          material changes, provide additional notice where appropriate.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Contact">
        <p>
          For privacy questions, requests, or grievances, contact our grievance
          officer at{" "}
          <a href="mailto:info@stratifyr.in">info@stratifyr.in</a>. We will
          acknowledge and respond within the timelines required by applicable
          law.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
