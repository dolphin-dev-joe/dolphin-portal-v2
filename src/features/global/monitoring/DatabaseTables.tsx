import { useMemo, useState } from "react";
import { Card, Chip, EmptyState, SearchField, Switch, Table, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import { ColumnTitle } from "@components/table/TableTooltip";
import { formatDateTimeShort } from "@utils/date";
import type { IDatabaseHealth } from "./interfaces";
import { SYSTEM_SCHEMAS, formatBytes, formatNumber } from "./format";

/** The largest tables of one database, with a size bar relative to the biggest. */
export function DatabaseTables({ db }: { db: IDatabaseHealth }) {
  const hasSystem = db.tables.some((t) => SYSTEM_SCHEMAS.has(t.schema));
  const [showSystem, setShowSystem] = useState(false);
  const [search, setSearch] = useState("");

  const tables = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.tables.filter(
      (t) =>
        (showSystem || !SYSTEM_SCHEMAS.has(t.schema)) &&
        (!q || `${t.schema}.${t.name}`.toLowerCase().includes(q)),
    );
  }, [db.tables, showSystem, search]);

  const largest = Math.max(...tables.map((t) => t.totalBytes), 1);
  const shownBytes = tables.reduce((sum, t) => sum + t.totalBytes, 0);

  return (
    <Card className="p-0">
      <Card.Header className="flex flex-col gap-3 p-5 pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-0.5">
          <Card.Title>Tabel · {db.name}</Card.Title>
          <Card.Description>
            {formatNumber(tables.length)} tabel · {formatBytes(shownBytes)} dari total database{" "}
            {formatBytes(db.sizeBytes)}. Jumlah baris adalah estimasi Postgres.
          </Card.Description>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {hasSystem && (
            <Switch isSelected={showSystem} onChange={setShowSystem} size="sm">
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                <span className="text-sm">Schema sistem</span>
              </Switch.Content>
            </Switch>
          )}
          <SearchField value={search} onChange={setSearch} aria-label="Cari tabel" className="w-full sm:w-56">
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="Cari tabel…" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
        </div>
      </Card.Header>

      <Table>
        <Table.ScrollContainer>
          <Table.Content aria-label={`Tabel database ${db.name}`} className="min-w-200">
            <Table.Header>
              <Table.Column isRowHeader>Tabel</Table.Column>
              <Table.Column className="w-64">Ukuran</Table.Column>
              <Table.Column className="text-end">
                <ColumnTitle title="Baris" tooltip="Estimasi dari statistik Postgres (n_live_tup), bukan COUNT(*)." />
              </Table.Column>
              <Table.Column className="text-end">
                <ColumnTitle
                  title="Baris mati"
                  tooltip="Baris lama yang belum dibersihkan VACUUM. Banyak baris mati = tabel membengkak."
                />
              </Table.Column>
              <Table.Column className="text-end">Index</Table.Column>
              <Table.Column className="text-end">
                <ColumnTitle
                  title="Scan"
                  tooltip="Seq scan / index scan sejak statistik di-reset. Seq scan tinggi di tabel besar bisa berarti index kurang."
                />
              </Table.Column>
              <Table.Column>Vacuum terakhir</Table.Column>
            </Table.Header>
            <Table.Body
              items={tables}
              renderEmptyState={() => (
                <EmptyState className="flex flex-col items-center gap-2 py-10 text-center">
                  <Icon icon="mdi:table-off" className="size-6 text-muted" />
                  <Typography type="body-sm" color="muted">
                    Tidak ada tabel yang cocok.
                  </Typography>
                </EmptyState>
              )}
            >
              {(t) => (
                <Table.Row id={`${t.schema}.${t.name}`}>
                  <Table.Cell>
                    <div className="flex items-center gap-2">
                      {t.schema !== "public" && (
                        <Chip size="sm" variant="soft" color={SYSTEM_SCHEMAS.has(t.schema) ? "default" : "accent"}>
                          <Chip.Label>{t.schema}</Chip.Label>
                        </Chip>
                      )}
                      <span className="font-mono text-sm">{t.name}</span>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-default-100">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${Math.max((t.totalBytes / largest) * 100, 2)}%` }}
                        />
                      </div>
                      <span className="w-18 shrink-0 text-end text-sm tabular-nums">{formatBytes(t.totalBytes)}</span>
                    </div>
                  </Table.Cell>
                  <Table.Cell className="text-end tabular-nums">{formatNumber(t.rowEstimate)}</Table.Cell>
                  <Table.Cell
                    className={`text-end tabular-nums ${
                      t.deadRows > 1000 && t.deadRows > t.rowEstimate * 0.2 ? "text-warning" : "text-muted"
                    }`}
                  >
                    {formatNumber(t.deadRows)}
                  </Table.Cell>
                  <Table.Cell className="text-end text-muted tabular-nums">{formatBytes(t.indexBytes)}</Table.Cell>
                  <Table.Cell className="text-end text-muted tabular-nums">
                    {formatNumber(t.seqScans)} / {formatNumber(t.indexScans)}
                  </Table.Cell>
                  <Table.Cell className="text-muted">
                    {t.lastVacuum ? formatDateTimeShort(t.lastVacuum) : "-"}
                  </Table.Cell>
                </Table.Row>
              )}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </Card>
  );
}
