import LegalPage from "@/components/LegalPage";

const privacySections = [
  { type: "intro" as const },
  { type: "list" as const, titleKey: "dataCollectedTitle", descKey: "dataCollectedDesc", listKeys: ["dataCollectedList.0", "dataCollectedList.1", "dataCollectedList.2", "dataCollectedList.3", "dataCollectedList.4"] },
  { type: "list" as const, titleKey: "whyCollectTitle", descKey: "whyCollectDesc", listKeys: ["whyCollectList.0", "whyCollectList.1", "whyCollectList.2", "whyCollectList.3", "whyCollectList.4"] },
  { type: "section" as const, titleKey: "cookiesTitle", descKey: "cookiesDesc" },
  { type: "list" as const, titleKey: "thirdPartyTitle", descKey: "thirdPartyDesc", listKeys: ["thirdPartyList.0", "thirdPartyList.1", "thirdPartyList.2"] },
  { type: "section" as const, titleKey: "paymentTitle", descKey: "paymentDesc" },
  { type: "section" as const, titleKey: "retentionTitle", descKey: "retentionDesc" },
  { type: "list" as const, titleKey: "rightsTitle", descKey: "rightsDesc", listKeys: ["rightsList.0", "rightsList.1", "rightsList.2", "rightsList.3", "rightsList.4", "rightsList.5"] },
  { type: "section" as const, titleKey: "contactTitle", descKey: "contactDesc" },
];

const PrivacyPolicyPage = () => <LegalPage prefix="privacy" sections={privacySections} />;
export default PrivacyPolicyPage;
