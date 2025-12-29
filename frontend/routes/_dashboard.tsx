import { Outlet } from "react-router";

import { DashboardLayout, PageContainer } from "@toolpad/core";

export default function Page() {
  return (
    <DashboardLayout>
      <PageContainer>
        <Outlet />
      </PageContainer>
    </DashboardLayout>
  );
}
