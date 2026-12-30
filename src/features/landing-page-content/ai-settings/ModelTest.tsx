import { Button, Typography } from "@heroui/react";
import { useCustomMutation, type HttpError } from "@refinedev/core";
import { Icon } from "@iconify/react";

import { AI_TEST_URL, type IAiTestResult, type ReasoningEffort } from "./interfaces";

interface ModelTestProps {
  model: string;
  reasoningEffort: ReasoningEffort;
}

/** Sends one short message to the selected model, saved or not. */
export function ModelTest({ model, reasoningEffort }: ModelTestProps) {
  const { mutate, mutation } = useCustomMutation<{ data: IAiTestResult }>();
  const result = mutation.data?.data?.data;
  const error = mutation.error as HttpError | null;

  return (
    <div className="mt-4 flex flex-col items-start gap-3 rounded-2xl bg-surface-secondary p-4">
      <Button
        size="sm"
        variant="secondary"
        isPending={mutation.isPending}
        onPress={() =>
          mutate({
            url: AI_TEST_URL,
            method: "post",
            values: { model, reasoningEffort },
            successNotification: false,
            errorNotification: false,
          })
        }
      >
        <Icon icon="mdi:flask-outline" width={16} />
        Coba model ini
      </Button>
      <div role="status" className="empty:hidden">
        {result && (
          <>
            <Typography type="body-sm">{result.reply}</Typography>
            <Typography type="body-xs" color="muted" className="mt-1">
              Dijawab dalam {(result.latencyMs / 1000).toFixed(1).replace(".", ",")} detik
            </Typography>
          </>
        )}
        {error && (
          <Typography type="body-sm" className="text-danger">
            Model tidak menjawab. {error.message}
          </Typography>
        )}
      </div>
    </div>
  );
}
