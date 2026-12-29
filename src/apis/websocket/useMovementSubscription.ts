import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useWebSocket } from "@/apis/websocket/WebSocketProvider";
import { useWorkspaces } from "@/apis/hooks/useWorkspaces";
import type { Movement } from "@/models/Movement";
import type { PageResponse } from "@/models/BaseMode";
import { EventType, type EventWrapper } from "@/apis/websocket/EventWrapper";

const EXPENSES_QUERY_KEY = "movement-history" as const;
const DEFAULT_PAGE_SIZE = 25;

export const useMovementSubscription = () => {
  const queryClient = useQueryClient();
  const ws = useWebSocket();
  const { data: memberships = [] } = useWorkspaces();

  const topics = useMemo(
    () =>
      memberships.flatMap((m) => [
        `/topic/movimientos/${m.workspaceId}/new`,
        `/topic/movimientos/${m.workspaceId}/delete`,
      ]),
    [memberships]
  );

  const callbackRef = useRef<((event: EventWrapper<Movement | number>) => void) | null>(null);
  useLayoutEffect(() => {
    callbackRef.current = (event: EventWrapper<Movement | number>) => {

      const queries = queryClient.getQueriesData<PageResponse<Movement>>({
        queryKey: [EXPENSES_QUERY_KEY],
        exact: false,
      });
      queries.forEach(([queryKey, oldData]) => {
        if (!oldData) return;

        queryClient.setQueryData(queryKey, (old?: PageResponse<Movement>) => {
          if (!old) return old;
          let content = [...old.content];
          let totalElements = old.totalElements;

          switch (event.eventType) {
            case EventType.MOVEMENT_ADDED: {
              const payload = event.message as Movement;
              const existingIndex = old.content.findIndex(
                (s) => s.id === payload.id
              );
              if (existingIndex !== -1) {
                content = [
                  ...old.content.slice(0, existingIndex),
                  payload,
                  ...old.content.slice(existingIndex + 1),
                ];
              } else {
                const isFirstPage =
                  Array.isArray(queryKey) && queryKey[1] === 0;

                if (isFirstPage) {
                  content = [payload, ...old.content].slice(
                    0,
                    DEFAULT_PAGE_SIZE
                  );
                  totalElements = old.totalElements + 1;
                } else {
                  void queryClient.invalidateQueries({
                    queryKey: [EXPENSES_QUERY_KEY],
                  });
                  return old;
                }
              }
              break;
            }
            case EventType.MOVEMENT_DELETED: {
              const deletedId = event.message as number;
              const newContent = content.filter((s) => s.id !== deletedId);

              if (newContent.length !== content.length) {
                totalElements -= 1;
              }

              content = newContent;
              break;
            }

            default:
              console.warn("⚠️ Evento desconocido:", event.eventType);
          }

          return {
            ...old,
            content,
            totalElements,
            totalPages: Math.ceil(totalElements / DEFAULT_PAGE_SIZE),
          };
        });
      });
    };
  });

  useEffect(() => {
    if (!ws.isConnected || topics.length === 0) return;

    const callback = (event: EventWrapper<Movement | number>) => callbackRef.current!(event);

    topics.forEach((topic) => ws.subscribe(topic, callback));

    return () => {
      topics.forEach((topic) => ws.unsubscribe(topic, callback));
    };
  }, [ws, ws.isConnected, topics]);
};
