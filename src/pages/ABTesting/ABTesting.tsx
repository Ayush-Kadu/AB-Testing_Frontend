// ============================================================================
// A/B Testing — route-level page.
// Mirrors the app's page/component split convention (see e.g.
// pages/Packages/PackageTable.tsx): thin wrapper here, real logic in
// components/ABTesting/ABTestingDashboard.tsx.
// ============================================================================
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import ABTestingDashboard from "../../components/ABTesting/ABTestingDashboard";

export default function ABTesting() {
  return (
    <>
      <PageMeta title="A/B Testing | Technians" description="" />
      <PageBreadcrumb pageTitle="A/B Testing" />
      <div className="space-y-6">
        <ABTestingDashboard />
      </div>
    </>
  );
}
