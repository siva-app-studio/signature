import { IonApp, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { Navigate, Route, useLocation } from "react-router-dom";
import { FaceId } from "./components/FaceId";
import { Icon } from "./components/Icon";
import { Messages } from "./components/Messages";
import { Splash } from "./components/Splash";
import { haptic } from "./haptics";
import { ActivityPage } from "./pages/ActivityPage";
import { ApprovalPage } from "./pages/ApprovalPage";
import { DelegatePage } from "./pages/DelegatePage";
import { InboxPage } from "./pages/InboxPage";
import { SearchPage } from "./pages/SearchPage";
import { StoreProvider, useStore } from "./store";

const TABS = [
  { tab: "inbox", label: "Inbox" },
  { tab: "activity", label: "Activity" },
  { tab: "delegate", label: "Delegate" },
] as const;

function Tabs() {
  const { pending, parked, tabsHidden } = useStore();
  const waiting = pending.filter((a) => !parked[a.id]).length;
  const { pathname } = useLocation();
  const at = TABS.findIndex((t) => pathname.startsWith(`/tabs/${t.tab}`));
  const hidden = tabsHidden || pathname.startsWith("/tabs/search");
  return (
    <IonTabs>
      {/* The `ion-page` class here and `swipeGesture` on the outer outlet keep the tab mounted under an open approval,
          so its scroll position and search text survive and swipe back has something to reveal. */}
      <IonRouterOutlet className="ion-page">
        <Route path="inbox" element={<InboxPage />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="delegate" element={<DelegatePage />} />
        <Route path="search" element={<SearchPage />} />
        <Route index element={<Navigate to="inbox" replace />} />
      </IonRouterOutlet>
      <IonTabBar slot="bottom" id="tabs" className={hidden ? "tabs tabs-hidden" : "tabs"} style={{ "--at": String(Math.max(0, at)) } as Record<string, string>}>
        {TABS.map((t) => (
          <IonTabButton key={t.tab} tab={t.tab} href={`/tabs/${t.tab}`} onClick={haptic.select}>
            <Icon name={t.tab} size={24} />
            <IonLabel>{t.label}</IonLabel>
            {t.tab === "inbox" && waiting > 0 && <span className="badge num">{waiting}<span className="sr"> waiting</span></span>}
          </IonTabButton>
        ))}
        <IonTabButton tab="search" href="/tabs/search" className="tab-search" aria-label="Search approvals">
          <Icon name="search" size={26} weight={2} />
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  );
}

export function App() {
  return (
    <IonApp>
      <StoreProvider>
        <IonReactRouter>
          {/* Approvals sit outside the tabs, so opening one covers the tab bar as iOS does. */}
          <IonRouterOutlet swipeGesture>
            <Route path="/tabs/*" element={<Tabs />} />
            <Route path="/approval/:id" element={<ApprovalPage />} />
            <Route path="/" element={<Navigate to="/tabs/inbox" replace />} />
          </IonRouterOutlet>
          <Messages />
        </IonReactRouter>
        <FaceId />
      </StoreProvider>
      <Splash />
    </IonApp>
  );
}
