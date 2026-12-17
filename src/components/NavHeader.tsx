import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Avatar,
  Button,
  Divider,
  Drawer,
  Flex,
  Grid,
  Menu,
  Popover,
  Segmented,
  Tag,
  theme,
  Typography,
} from "antd";
import BookOutlined from "@ant-design/icons/BookOutlined";
import CalculatorOutlined from "@ant-design/icons/CalculatorOutlined";
import FundOutlined from "@ant-design/icons/FundOutlined";
import LineChartOutlined from "@ant-design/icons/LineChartOutlined";
import LogoutOutlined from "@ant-design/icons/LogoutOutlined";
import MenuOutlined from "@ant-design/icons/MenuOutlined";
import MoonOutlined from "@ant-design/icons/MoonOutlined";
import QuestionCircleOutlined from "@ant-design/icons/QuestionCircleOutlined";
import SafetyOutlined from "@ant-design/icons/SafetyOutlined";
import SettingOutlined from "@ant-design/icons/SettingOutlined";
import SunOutlined from "@ant-design/icons/SunOutlined";
import TrophyOutlined from "@ant-design/icons/TrophyOutlined";
import UserOutlined from "@ant-design/icons/UserOutlined";
import { useKeycloak } from "@react-keycloak/web";
import { useRouter, useRouterState } from "@tanstack/react-router";
import { Header } from "antd/es/layout/layout";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { useCurrentUser } from "@/apis/hooks/useCurrentUser";
import { useUserRoles } from "@/apis/hooks/useUserRoles";
import { RoleEnum } from "@/enums/RoleEnum";
import { UserTypeEnum } from "@/enums/UserTypeEnum";
import { useTheme } from "@/apis/theme/ThemeContext";
import { useNotificationSubscription } from "@/apis/websocket/useNotificationSubscription";
import { AppsGrid } from "@/components/AppsGrid";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import NavTour from "@/components/NavTour";
import NotificationBell from "@/components/NotificationBell";
import WorkspaceSelector from "@/components/WorkspaceSelector";
import { getUserDisplayName } from "@/utils/userDisplayName";
import { getServiceLabels } from "@/utils/serviceLabels";

const { Text } = Typography;
const { useBreakpoint } = Grid;

const USER_TYPE_COLOR: Record<string, string> = {
  PERSONAL: "blue",
  ENTERPRISE: "green",
};

type SideBarItem = {
  key: string;
  icon: React.ReactNode;
  label: string;
  path: string;
  roles?: string[];
};

const getNavItems = (userType: UserTypeEnum | null, t: TFunction): SideBarItem[] => {
  const labels = getServiceLabels(userType, t);

  return [
    {
      key: "servicios",
      icon: <BookOutlined />,
      label: labels.plural,
      path: "/services",
      roles: [RoleEnum.ADMIN, RoleEnum.FAMILY, RoleEnum.GUEST],
    },
    {
      key: "budgets",
      icon: <FundOutlined />,
      label: t("nav.budgets"),
      path: "/budgets",
      roles: [RoleEnum.ADMIN, RoleEnum.FAMILY, RoleEnum.GUEST],
    },
    {
      key: "movements",
      icon: <LineChartOutlined />,
      label: t("nav.movements"),
      path: "/movements",
      roles: [RoleEnum.ADMIN, RoleEnum.FAMILY, RoleEnum.GUEST],
    },
  ];
};

// Items que van en el dropdown del usuario
const getUserMenuItems = (t: TFunction): SideBarItem[] => [
  {
    key: "settings",
    icon: <SettingOutlined />,
    label: t("nav.settings"),
    path: "/settings",
    roles: [RoleEnum.ADMIN, RoleEnum.FAMILY, RoleEnum.GUEST],
  },
  {
    key: "help",
    icon: <QuestionCircleOutlined />,
    label: t("nav.help"),
    path: "/help",
    roles: [RoleEnum.ADMIN, RoleEnum.FAMILY, RoleEnum.GUEST],
  },
  {
    key: "goals",
    icon: <TrophyOutlined />,
    label: t("nav.goals"),
    path: "/goals",
    roles: [RoleEnum.ADMIN, RoleEnum.FAMILY, RoleEnum.GUEST],
  },
  {
    key: "utilities",
    icon: <CalculatorOutlined />,
    label: t("nav.utilities"),
    path: "/utilities",
    roles: [RoleEnum.ADMIN, RoleEnum.FAMILY, RoleEnum.GUEST],
  },
  {
    key: "admin",
    icon: <SafetyOutlined />,
    label: t("nav.admin"),
    path: "/admin",
    roles: [RoleEnum.ADMIN],
  },
];

interface ProfileMenuItemProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}

function ProfileMenuItem({ icon, label, onClick, danger }: ProfileMenuItemProps) {
  const { token } = theme.useToken();
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: "100%",
        border: "none",
        background: "transparent",
        font: "inherit",
        textAlign: "left",
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 16px",
        cursor: "pointer",
        color: danger ? token.colorError : token.colorText,
        transition: "background 0.15s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = token.colorFillTertiary;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
      }}
    >
      <span style={{ fontSize: 15, display: "flex" }}>{icon}</span>
      <Text style={{ fontSize: 13, color: "inherit" }}>{label}</Text>
    </button>
  );
}

function ProfileTile({ icon, label, onClick }: Omit<ProfileMenuItemProps, "danger">) {
  const { token } = theme.useToken();
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: "none",
        background: "transparent",
        font: "inherit",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        width: 72,
        padding: 8,
        borderRadius: token.borderRadiusLG,
        cursor: "pointer",
        color: token.colorText,
        textAlign: "center",
        transition: "background 0.15s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = token.colorFillTertiary;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
      }}
    >
      <span style={{ fontSize: 20, display: "flex" }}>{icon}</span>
      <Text style={{ fontSize: 11 }}>{label}</Text>
    </button>
  );
}

// ── NavSlider ──────────────────────────────────────────────────────────────

interface NavSliderProps {
  items: SideBarItem[];
  activeKey: string;
  onSelect: (item: SideBarItem) => void;
  token: ReturnType<typeof theme.useToken>["token"];
  onRefRegister?: (key: string, el: HTMLButtonElement | null) => void;
}

function NavSlider({ items, activeKey, onSelect, token, onRefRegister }: NavSliderProps) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const barRef = useRef<HTMLDivElement | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    const idx = items.findIndex((i) => i.key === activeKey);
    const el = itemRefs.current[idx];
    const bar = barRef.current;
    if (!bar) return;

    if (!el) {
      bar.style.left = "0px";
      bar.style.width = "0px";
      return;
    }

    if (!mountedRef.current) {
      // Primera vez: posicionar sin transición
      bar.style.transition = "none";
      bar.style.left = `${el.offsetLeft}px`;
      bar.style.width = `${el.offsetWidth}px`;
      // Forzar reflow para que el siguiente cambio de transition se aplique
      bar.getBoundingClientRect();
      bar.style.transition =
        "left 0.35s cubic-bezier(0.25, 1, 0.5, 1), width 0.35s cubic-bezier(0.25, 1, 0.5, 1)";
      mountedRef.current = true;
    } else {
      bar.style.left = `${el.offsetLeft}px`;
      bar.style.width = `${el.offsetWidth}px`;
    }
  }, [activeKey, items]);

  return (
    <nav
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 0,
        flex: "0 0 auto",
      }}
    >
      {items.map((item, idx) => {
        const isActive = item.key === activeKey;
        return (
          <button
            key={item.key}
            ref={(el) => {
              itemRefs.current[idx] = el;
              onRefRegister?.(item.key, el);
            }}
            onClick={() => onSelect(item)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "0 16px",
              height: 56,
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: isActive ? token.colorPrimary : token.colorTextSecondary,
              fontSize: token.fontSize,
              fontFamily: "inherit",
              fontWeight: isActive ? 600 : 400,
              transition: `color 0.25s cubic-bezier(0.25, 1, 0.5, 1),
                           font-weight 0.25s cubic-bezier(0.25, 1, 0.5, 1)`,
              whiteSpace: "nowrap",
            }}
            onMouseEnter={(e) => {
              if (!isActive) (e.currentTarget as HTMLButtonElement).style.color = token.colorText;
            }}
            onMouseLeave={(e) => {
              if (!isActive) (e.currentTarget as HTMLButtonElement).style.color = token.colorTextSecondary;
            }}
          >
            <span style={{ fontSize: 15, lineHeight: 1, display: "flex" }}>
              {item.icon}
            </span>
            {item.label}
          </button>
        );
      })}

      {/* Sliding indicator bar */}
      <div
        ref={barRef}
        style={{
          position: "absolute",
          bottom: 0,
          height: 2,
          backgroundColor: token.colorPrimary,
          borderRadius: "1px 1px 0 0",
          left: 0,
          width: 0,
          pointerEvents: "none",
        }}
      />
    </nav>
  );
}

// ── NavHeader ──────────────────────────────────────────────────────────────

export default function NavHeader() {
  const { t } = useTranslation();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { keycloak } = useKeycloak();
  const { token } = theme.useToken();
  const { isDark, toggleTheme } = useTheme();

  const router = useRouter();
  const currentPath = useRouterState({ select: (s) => s.location.pathname });
  const { hasAnyRole } = useUserRoles();
  const { data: currentUser } = useCurrentUser();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const closeProfile = () => setProfileOpen(false);

  useNotificationSubscription();

  // Nombre y email del usuario - usa currentUser con fallback
  const displayName = currentUser ? getUserDisplayName(currentUser) : null;
  const email = currentUser?.email;

  // Generar items de navegación dinámicamente según el tipo de usuario
  const navItems = useMemo(
    () => getNavItems(currentUser?.userType ?? null, t),
    [currentUser?.userType, t],
  );
  const userMenuItems = useMemo(() => getUserMenuItems(t), [t]);

  // Tour state and refs
  const [tourOpen, setTourOpen] = useState(false);
  const navRefsMap = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleRefRegister = useCallback(
    (key: string, el: HTMLButtonElement | null) => {
      navRefsMap.current[key] = el;
    },
    [],
  );

  // Show tour only on desktop when user hasn't seen it
  const shouldShowTour = !isMobile && currentUser?.metadata?.hasSeenTour === false;

  useEffect(() => {
    if (shouldShowTour && !tourOpen) {
      // Small delay for DOM to be ready
      const timer = setTimeout(() => setTourOpen(true), 500);
      return () => clearTimeout(timer);
    }
  }, [shouldShowTour, tourOpen]);

  const visibleItems = navItems.filter(
    (item) => !item.roles?.length || hasAnyRole(...(item.roles ?? [])),
  );

  const userMenuVisible = userMenuItems.filter(
    (item) => !item.roles?.length || hasAnyRole(...(item.roles ?? [])),
  );
  // En el popover de perfil (desktop), "admin" se muestra en su propia fila debajo de
  // Apps en vez de junto con el resto de los tiles — en el drawer mobile (sin sección de
  // Apps) sigue yendo mezclado con el resto de userMenuVisible.
  const desktopUserMenuTiles = userMenuVisible.filter((item) => item.key !== "admin");
  const adminMenuItem = userMenuVisible.find((item) => item.key === "admin");

  const isHome = currentPath === "/";
  const activeKey = visibleItems.find((i) => i.path === currentPath)?.key ?? "";

  const handleClick = (item: SideBarItem) => {
    setDrawerOpen(false);
    router.navigate({ to: item.path });
  };

  const ThemeToggle = (
    <Segmented
      value={isDark ? "dark" : "light"}
      onChange={(v) => {
        if (v !== (isDark ? "dark" : "light")) toggleTheme();
      }}
      shape="round"
      options={[
        {
          label: (
            <span aria-label={t("nav.lightMode")}>
              <SunOutlined />
            </span>
          ),
          value: "light",
        },
        {
          label: (
            <span aria-label={t("nav.darkMode")}>
              <MoonOutlined />
            </span>
          ),
          value: "dark",
        },
      ]}
    />
  );

  const ProfilePopoverContent = (
    <div style={{ width: 220 }}>
      <div style={{ padding: "12px 16px" }}>
        <Text strong style={{ display: "block" }}>
          {displayName || email}
        </Text>
        {currentUser?.userType && (
          <Tag
            color={USER_TYPE_COLOR[currentUser.userType] ?? "default"}
            style={{ marginTop: 4, marginInlineEnd: 0 }}
          >
            {currentUser.userType}
          </Tag>
        )}
      </div>
      <Divider style={{ margin: 0 }} />
      <Flex gap={8} wrap style={{ padding: "8px 16px" }}>
        {desktopUserMenuTiles.map((item) => (
          <ProfileTile
            key={item.key}
            icon={item.icon}
            label={item.label}
            onClick={() => {
              router.navigate({ to: item.path });
              closeProfile();
            }}
          />
        ))}
        <ProfileTile
          icon={isDark ? <SunOutlined /> : <MoonOutlined />}
          label={isDark ? t("nav.lightMode") : t("nav.darkMode")}
          onClick={() => {
            toggleTheme();
            closeProfile();
          }}
        />
      </Flex>
      <Divider style={{ margin: 0 }} />
      <div style={{ padding: "12px 16px" }}>
        <Flex justify="space-between" align="center">
          <Text type="secondary" style={{ fontSize: 11 }}>
            {t("nav.language")}
          </Text>
          <LanguageSwitcher />
        </Flex>
      </div>
      <Divider style={{ margin: 0 }} />
      <div style={{ padding: "12px 16px" }}>
        <Text type="secondary" style={{ fontSize: 11 }}>
          {t("nav.apps")}
        </Text>
        <div style={{ marginTop: 8 }}>
          <AppsGrid />
        </div>
      </div>
      {adminMenuItem && (
        <>
          <Divider style={{ margin: 0 }} />
          <div style={{ padding: "4px 0" }}>
            <ProfileMenuItem
              icon={adminMenuItem.icon}
              label={adminMenuItem.label}
              onClick={() => {
                router.navigate({ to: adminMenuItem.path });
                closeProfile();
              }}
            />
          </div>
        </>
      )}
      <Divider style={{ margin: 0 }} />
      <div style={{ padding: "4px 0" }}>
        <ProfileMenuItem
          icon={<LogoutOutlined />}
          label={t("nav.logout")}
          danger
          onClick={() => {
            closeProfile();
            keycloak.logout();
          }}
        />
      </div>
    </div>
  );

  const UserAvatar = (
    <Popover
      content={ProfilePopoverContent}
      placement="bottomRight"
      trigger="click"
      open={profileOpen}
      onOpenChange={setProfileOpen}
      styles={{ root: { marginTop: 8 }, content: { padding: 0 } }}
    >
      <button
        type="button"
        ref={(el) => handleRefRegister("profile", el as HTMLButtonElement)}
        style={{ display: "inline-flex", padding: 0, border: "none", background: "transparent", borderRadius: "50%" }}
        aria-label={t("nav.profile")}
        aria-haspopup="true"
        aria-expanded={profileOpen}
      >
        <Avatar
          size={36}
          icon={<UserOutlined />}
          style={{ backgroundColor: token.colorPrimary, flexShrink: 0, cursor: "pointer" }}
        />
      </button>
    </Popover>
  );

  return (
    <>
      <Header
        style={{
          position: "sticky",
          top: 0,
          width: "100%",
          zIndex: 100,
          background: token.colorBgContainer,
          padding: "0 16px",
          boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 56,
        }}
      >
        {/* Mobile: hamburger + logo + avatar */}
        {isMobile ? (
          <>
            <Button
              type="text"
              icon={<MenuOutlined style={{ fontSize: 20 }} />}
              onClick={() => setDrawerOpen(true)}
              aria-label={t("nav.openMenu")}
            />
            <button
              onClick={() => router.navigate({ to: "/" })}
              style={{
                position: "absolute",
                left: "50%",
                transform: "translateX(-50%)",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                padding: 4,
                display: "flex",
                alignItems: "center",
                borderRadius: token.borderRadiusSM,
                outline: isHome ? `2px solid ${token.colorPrimary}` : "none",
                outlineOffset: 2,
                transition: "outline 0.2s",
              }}
            >
              <img src="/favicon.png" alt="Movements" style={{ height: 40, width: 40 }} />
            </button>
            <Flex align="center" gap={4}>
              <NotificationBell />
              {UserAvatar}
            </Flex>
          </>
        ) : (
          <>
            {/* Desktop: logo izquierda + workspace selector + nav centrado + avatar */}
            <Flex style={{ flex: 1 }} align="center" gap={12}>
              <button
                onClick={() => router.navigate({ to: "/" })}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: 4,
                  display: "flex",
                  alignItems: "center",
                  borderRadius: token.borderRadiusSM,
                  outline: isHome ? `2px solid ${token.colorPrimary}` : "none",
                  outlineOffset: 2,
                  transition: "outline 0.2s",
                }}
              >
                <img src="/favicon.png" alt="Movements" style={{ height: 40, width: 40 }} />
              </button>
              <WorkspaceSelector />
            </Flex>
            <NavSlider
              items={visibleItems}
              activeKey={activeKey}
              onSelect={handleClick}
              token={token}
              onRefRegister={handleRefRegister}
            />
            <Flex style={{ flex: 1 }} justify="flex-end" align="center" gap={8}>
              <NotificationBell />
              {UserAvatar}
            </Flex>
          </>
        )}
      </Header>

      {/* Mobile Drawer */}
      <Drawer
        title={
          <Flex vertical>
            <Text strong>{displayName || email}</Text>
            {displayName && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                {email}
              </Text>
            )}
            {currentUser?.userType && (
              <Tag
                color={USER_TYPE_COLOR[currentUser.userType] ?? "default"}
                style={{ marginTop: 4, alignSelf: "flex-start", fontSize: 11 }}
              >
                {currentUser.userType}
              </Tag>
            )}
          </Flex>
        }
        placement="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        size={240}
        styles={{ body: { padding: 0 } }}
      >
        <WorkspaceSelector compact />
        <Menu
          mode="inline"
          selectedKeys={[activeKey]}
          style={{ border: "none", paddingTop: 8 }}
          items={[
            ...visibleItems.map((item) => ({
              key: item.key,
              icon: item.icon,
              label: item.label,
              onClick: () => handleClick(item),
            })),
            { type: "divider" as const },
            ...userMenuVisible.map((item) => ({
              key: item.key,
              icon: item.icon,
              label: item.label,
              onClick: () => handleClick(item),
            })),
          ]}
        />
        <div style={{ padding: "16px 16px 0" }}>
          <Flex gap={8} style={{ marginBottom: 8 }}>
            {ThemeToggle}
            <Text type="secondary" style={{ lineHeight: "32px", fontSize: 13 }}>
              {isDark ? t("nav.darkMode") : t("nav.lightMode")}
            </Text>
          </Flex>
          <Flex gap={8} style={{ marginBottom: 16 }}>
            <LanguageSwitcher />
          </Flex>
          <Button
            block
            danger
            icon={<LogoutOutlined />}
            onClick={() => keycloak.logout()}
          >
            {t("nav.logout")}
          </Button>
        </div>
      </Drawer>

      {/* Navigation Tour */}
      {shouldShowTour && (
        <NavTour
          open={tourOpen}
          onClose={() => setTourOpen(false)}
          navRefsMap={navRefsMap}
        />
      )}
    </>
  );
}
