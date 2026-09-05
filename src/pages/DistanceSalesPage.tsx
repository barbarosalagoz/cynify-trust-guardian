import LegalPage from "@/components/LegalPage";

// DRAFT PENDING LEGAL REVIEW (5 Sep 2026): the September 2026 revision of the
// distance-sales copy in LanguageContext (seller identity switched from
// Paddle-as-merchant-of-record to the company itself, registered address,
// jurisdiction) has not yet been reviewed by counsel. Deliberately a comment
// only — nothing on the rendered page says "draft".

const distanceSalesSections = [
  { type: "intro" as const },
  { type: "section" as const, titleKey: "sellerTitle", descKey: "sellerName" },
  { type: "section" as const, titleKey: "buyerTitle", descKey: "buyerDesc" },
  { type: "section" as const, titleKey: "subjectTitle", descKey: "subjectDesc" },
  { type: "section" as const, titleKey: "serviceTitle", descKey: "serviceDesc" },
  { type: "section" as const, titleKey: "deliveryTitle", descKey: "deliveryDesc" },
  { type: "list" as const, titleKey: "cancellationTitle", descKey: "cancellationDesc", listKeys: ["cancellationList.0", "cancellationList.1", "cancellationList.2"] },
  { type: "section" as const, titleKey: "disputeTitle", descKey: "disputeDesc" },
  { type: "section" as const, titleKey: "generalTitle", descKey: "generalDesc" },
];

const DistanceSalesPage = () => <LegalPage prefix="distanceSales" sections={distanceSalesSections} />;
export default DistanceSalesPage;
