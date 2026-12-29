import { useMutation } from "@tanstack/react-query";
import { api } from "@/apis/axios";

export type CronJobId =
  | "recurring-income"
  | "credit-installments"
  | "subscription-overdue"
  | "budget-badges";

export const useRunCronJob = () => {
  return useMutation({
    mutationFn: (jobId: CronJobId) =>
      api.post(`/admin/crons/${jobId}`).then((r) => r.data),
  });
};
