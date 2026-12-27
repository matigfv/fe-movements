import { App, Button, Card, Col, Collapse, DatePicker, Dropdown, Flex, Grid, Input, Row, Segmented, Select, Space, theme, Typography } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import type { MovementFilters } from "@/routes/movements";
import { TypeEnum, getTypeEnumLabel } from "@/enums/TypeEnum";
import { CurrencyEnum } from "@/enums/CurrencyEnum";
import { useCategory } from "@/apis/hooks/useCategory";
import { exportMovementsToCsv, exportMovementsToPdf } from "@/apis/movement/exportMovements";
import CreditCardOutlined from "@ant-design/icons/CreditCardOutlined";
import DownOutlined from "@ant-design/icons/DownOutlined";
import DownloadOutlined from "@ant-design/icons/DownloadOutlined";
import FilePdfOutlined from "@ant-design/icons/FilePdfOutlined";
import FilterOutlined from "@ant-design/icons/FilterOutlined";
import HistoryOutlined from "@ant-design/icons/HistoryOutlined";
import RiseOutlined from "@ant-design/icons/RiseOutlined";
import SearchOutlined from "@ant-design/icons/SearchOutlined";
import { useCurrency } from "@/apis/hooks/useCurrency";
import { useBanks } from "@/apis/hooks/useBank";
import { capitalizeFirst } from "@/utils/stringFunctions";
import { clearMovementFilters, countActiveFilters } from "@/utils/movementFilters";

const { Option } = Select;
const { Text } = Typography;
const { RangePicker } = DatePicker;
const DATE_FORMAT = "YYYY-MM-DD";

/** Espera tras la última letra antes de pedir los movimientos filtrados al backend. */
export const DESCRIPTION_DEBOUNCE_MS = 300;

type MovementView = "live" | "statement" | "history";

interface Props {
  onFiltersChange: (filters: MovementFilters) => void;
  initialFilters: MovementFilters;
  AddEditMovementModal: React.ComponentType<{ block?: boolean }>;
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Flex vertical gap={4}>
      <Text type="secondary" style={{ fontSize: 12 }}>
        {label}
      </Text>
      {children}
    </Flex>
  );
}

export default function MovementFilters({
  onFiltersChange,
  initialFilters,
  AddEditMovementModal,
}: Props) {
  const { t } = useTranslation();
  const { token } = theme.useToken();
  const typeEnumLabel = getTypeEnumLabel(t);
  // Las categorías se obtienen del workspace activo del usuario (DEFAULT_WORKSPACE)
  const { data: categories = [] } = useCategory();
  const [filters, setFilters] = useState<MovementFilters>(initialFilters);
  const { data: currencies = [] } = useCurrency();
  const { data: banks = [] } = useBanks();
  const { message } = App.useApp();
  const [exporting, setExporting] = useState(false);

  const handleExport = useCallback(
    async (format: "csv" | "pdf") => {
      setExporting(true);
      try {
        const count = await (format === "csv" ? exportMovementsToCsv : exportMovementsToPdf)(filters, t);
        if (count === 0) message.info(t("movements.exportNothingToExport"));
      } catch {
        message.error(t("movements.exportFailed"));
      } finally {
        setExporting(false);
      }
    },
    [filters, message, t],
  );

  const handleChange = useCallback(
    (
      key: keyof MovementFilters,
      value: string | boolean | null | string[] | TypeEnum[],
    ) => setFilters((prev) => ({ ...prev, [key]: value })),
    [],
  );

  const handleRangeChange = useCallback(
    (range: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null) =>
      setFilters((prev) => ({
        ...prev,
        dateFrom: range?.[0]?.format(DATE_FORMAT) ?? null,
        dateTo: range?.[1]?.format(DATE_FORMAT) ?? null,
      })),
    [],
  );

  const handleViewChange = useCallback(
    (view: MovementView) =>
      setFilters((prev) => ({
        ...prev,
        isLive: view === "live",
        currentStatement: view === "statement" || undefined,
        ...(view === "statement" ? { dateFrom: null, dateTo: null } : {}),
      })),
    [],
  );

  // The parent can reset the filters from outside (empty state, workspace switch).
  const [prevInitialFilters, setPrevInitialFilters] = useState(initialFilters);
  if (initialFilters !== prevInitialFilters) {
    setPrevInitialFilters(initialFilters);
    setFilters(initialFilters);
  }

  // El texto se envía al padre recién cuando el usuario deja de escribir, para no consultar
  // el backend por cada letra. El resto de los filtros se aplica de inmediato.
  const lastEmitted = useRef(filters);
  useEffect(() => {
    const emit = () => {
      lastEmitted.current = filters;
      onFiltersChange(filters);
    };
    if (lastEmitted.current.description === filters.description) {
      emit();
      return;
    }
    const timer = setTimeout(emit, DESCRIPTION_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [filters, onFiltersChange]);

  const activeCount = countActiveFilters(filters);
  const handleClear = useCallback(() => setFilters((prev) => clearMovementFilters(prev)), []);

  const segmentedOptions = useMemo(
    () => [
      {
        label: (
          <span>
            <RiseOutlined /> {t("movements.current")}
          </span>
        ),
        value: "live" as const,
      },
      {
        label: (
          <span>
            <CreditCardOutlined /> {t("movements.currentStatement")}
          </span>
        ),
        value: "statement" as const,
      },
      {
        label: (
          <span>
            <HistoryOutlined /> {t("movements.historical")}
          </span>
        ),
        value: "history" as const,
      },
    ],
    [t],
  );
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;
  const Modal = useMemo(() => <AddEditMovementModal block={isMobile} />, [AddEditMovementModal, isMobile]);

  return (
    <>
      <div
        style={{
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          justifyContent: isMobile ? "stretch" : "space-between",
          alignItems: isMobile ? "stretch" : "center",
          marginBottom: 30,
          gap: 12,
        }}
      >
        <Segmented
          options={segmentedOptions}
          value={filters.currentStatement ? "statement" : filters.isLive ? "live" : "history"}
          onChange={handleViewChange}
          size="large"
          shape="round"
          block={isMobile}
        />
        <Flex gap={12} vertical={isMobile}>
          <Space.Compact style={isMobile ? { width: "100%" } : undefined}>
            <Button
              size="large"
              icon={<DownloadOutlined />}
              loading={exporting}
              onClick={() => handleExport("csv")}
              style={isMobile ? { flex: 1 } : undefined}
            >
              {t("movements.exportCsv")}
            </Button>
            <Dropdown
              menu={{
                items: [{ key: "pdf", icon: <FilePdfOutlined />, label: t("movements.exportPdf") }],
                onClick: () => handleExport("pdf"),
              }}
            >
              <Button size="large" icon={<DownOutlined />} />
            </Dropdown>
          </Space.Compact>
          {Modal}
        </Flex>
      </div>

      <Collapse
        style={{ marginBottom: 16 }}
        items={[
          {
            key: "filters",
            label: (
              <Flex align="center" gap={8}>
                <FilterOutlined />
                <span>
                  {activeCount > 0
                    ? t("movements.filtersActive", { count: activeCount })
                    : t("movements.filters")}
                </span>
              </Flex>
            ),
            extra:
              activeCount > 0 ? (
                <Button
                  type="link"
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClear();
                  }}
                >
                  {t("movements.clearFilters")}
                </Button>
              ) : undefined,
            children: (
              <Card bordered={false} style={{ padding: 0 }}>
                <Row gutter={[16, 16]} align="bottom">
                  <Col xs={24} sm={12} md={8} lg={4}>
                    <FilterField label={t("movements.descriptionLabel")}>
                      <Input
                        placeholder={t("movements.searchPlaceholder")}
                        prefix={<SearchOutlined style={{ color: token.colorTextQuaternary }} />}
                        value={filters.description ?? ""}
                        onChange={(e) => handleChange("description", e.target.value)}
                        allowClear
                      />
                    </FilterField>
                  </Col>

                  <Col xs={24} sm={12} md={8} lg={4}>
                    <FilterField label={t("movements.typeLabel")}>
                      <Select
                        mode="multiple"
                        value={filters.type}
                        onChange={(val) => handleChange("type", val as TypeEnum[])}
                        placeholder={t("movements.all")}
                        allowClear
                        style={{ width: "100%" }}
                      >
                        {Object.values(TypeEnum).map((type) => (
                          <Option key={type} value={type}>
                            {typeEnumLabel[type]}
                          </Option>
                        ))}
                      </Select>
                    </FilterField>
                  </Col>

                  <Col xs={24} sm={12} md={8} lg={4}>
                    <FilterField label={t("movements.bankLabel")}>
                      <Select
                        mode="multiple"
                        value={filters.bank}
                        onChange={(val) => handleChange("bank", val as string[])}
                        placeholder={t("movements.all")}
                        allowClear
                        style={{ width: "100%" }}
                      >
                        {banks.map((bank) => (
                          <Option key={bank.id} value={bank.description}>
                            {capitalizeFirst(bank.description)}
                          </Option>
                        ))}
                      </Select>
                    </FilterField>
                  </Col>

                  <Col xs={24} sm={12} md={8} lg={4}>
                    <FilterField label={t("movements.currencyLabel")}>
                      <Select
                        mode="multiple"
                        value={filters.currency}
                        onChange={(val) =>
                          handleChange("currency", val as CurrencyEnum[])
                        }
                        placeholder={t("movements.allFeminine")}
                        allowClear
                        style={{ width: "100%" }}
                      >
                        {currencies.map((currency) => (
                          <Option key={currency.id} value={currency.symbol}>
                            {currency.symbol}
                          </Option>
                        ))}
                      </Select>
                    </FilterField>
                  </Col>

                  <Col xs={24} sm={12} md={8} lg={4}>
                    <FilterField label={t("movements.categoryLabel")}>
                      <Select
                        mode="multiple"
                        value={filters.categories}
                        onChange={(val) => handleChange("categories", val as string[])}
                        placeholder={t("movements.allFeminine")}
                        allowClear
                        style={{ width: "100%" }}
                      >
                        {categories.map((cat) => (
                          <Option key={cat.id} value={cat.description}>
                            {cat.description}
                          </Option>
                        ))}
                      </Select>
                    </FilterField>
                  </Col>
                  {!filters.isLive && !filters.currentStatement && (
                    <Col xs={24} sm={12} md={8} lg={6}>
                      <FilterField label={t("movements.dateRangeLabel")}>
                        <RangePicker
                          value={[
                            filters.dateFrom ? dayjs(filters.dateFrom) : null,
                            filters.dateTo ? dayjs(filters.dateTo) : null,
                          ]}
                          onChange={handleRangeChange}
                          format={DATE_FORMAT}
                          allowClear
                          style={{ width: "100%" }}
                        />
                      </FilterField>
                    </Col>
                  )}
                </Row>
              </Card>
            ),
          },
        ]}
      />
    </>
  );
}
