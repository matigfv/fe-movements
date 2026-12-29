import { useCallback, useEffect, useRef, useState } from "react";
import { Button, notification } from "antd";
import { useTranslation } from "react-i18next";

type Id = number | string;

interface UseUndoableDeleteOptions<T> {
  getId: (item: T) => Id;
  onDelete: (item: T) => Promise<unknown> | void;
  getMessage?: (item: T) => string;
  getBulkMessage?: (items: T[]) => string;
  onBulkSettled?: (items: T[], results: PromiseSettledResult<unknown>[]) => void;
  delayMs?: number;
}

interface UseUndoableDeleteResult<T> {
  requestDelete: (item: T) => void;
  requestDeleteMany: (items: T[]) => void;
  isPending: (item: T) => boolean;
}

const DEFAULT_DELAY_MS = 2000;

export function useUndoableDelete<T>({
  getId,
  onDelete,
  getMessage,
  getBulkMessage,
  onBulkSettled,
  delayMs = DEFAULT_DELAY_MS,
}: UseUndoableDeleteOptions<T>): UseUndoableDeleteResult<T> {
  const { t } = useTranslation();

  const [pendingIds, setPendingIds] = useState<Set<Id>>(new Set());
  const timersRef = useRef<Map<Id, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
      timersRef.current.clear();
    },
    [],
  );

  const clearPending = useCallback((id: Id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setPendingIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const requestDelete = useCallback(
    (item: T) => {
      const id = getId(item);
      const notificationKey = `undoable-delete-${id}`;

      setPendingIds((prev) => new Set(prev).add(id));

      const timer = setTimeout(() => {
        timersRef.current.delete(id);
        notification.destroy(notificationKey);
        void Promise.resolve(onDelete(item))
          .catch(() => {
            notification.error({
              message: t("common.undo.deleteFailed"),
              placement: "bottomRight",
            });
          })
          .finally(() => clearPending(id));
      }, delayMs);
      timersRef.current.set(id, timer);

      notification.open({
        key: notificationKey,
        message: getMessage ? getMessage(item) : t("common.undo.itemDeleted"),
        placement: "bottomRight",
        duration: delayMs / 1000,
        btn: (
          <Button
            size="small"
            type="primary"
            onClick={() => {
              clearPending(id);
              notification.destroy(notificationKey);
            }}
          >
            {t("common.undo.undoButton")}
          </Button>
        ),
      });
    },
    [getId, onDelete, getMessage, delayMs, t, clearPending],
  );

  const requestDeleteMany = useCallback(
    (items: T[]) => {
      if (items.length === 0) return;
      const ids = items.map(getId);
      const notificationKey = `undoable-delete-bulk-${ids.join("-")}`;

      setPendingIds((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.add(id));
        return next;
      });

      const timer = setTimeout(() => {
        ids.forEach((id) => timersRef.current.delete(id));
        notification.destroy(notificationKey);
        void Promise.allSettled(items.map((item) => onDelete(item))).then((results) => {
          ids.forEach((id) => clearPending(id));
          if (onBulkSettled) {
            onBulkSettled(items, results);
            return;
          }
          const anyFailed = results.some((r) => r.status === "rejected");
          if (anyFailed) {
            notification.error({
              message: t("common.undo.deleteFailed"),
              placement: "bottomRight",
            });
          }
        });
      }, delayMs);
      ids.forEach((id) => timersRef.current.set(id, timer));

      notification.open({
        key: notificationKey,
        message: getBulkMessage
          ? getBulkMessage(items)
          : t("common.undo.itemsDeleted", { count: items.length }),
        placement: "bottomRight",
        duration: delayMs / 1000,
        btn: (
          <Button
            size="small"
            type="primary"
            onClick={() => {
              ids.forEach((id) => clearPending(id));
              notification.destroy(notificationKey);
            }}
          >
            {t("common.undo.undoButton")}
          </Button>
        ),
      });
    },
    [getId, onDelete, getBulkMessage, onBulkSettled, delayMs, t, clearPending],
  );

  const isPending = useCallback((item: T) => pendingIds.has(getId(item)), [pendingIds, getId]);

  return { requestDelete, requestDeleteMany, isPending };
}
