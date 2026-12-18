import {
  getToolNotificationSubscriptions,
  setToolNotificationSubscription,
} from "../src/api/toolSubscriptions";
import type { ToolNotifications } from "../src/features/tools/notifications/toolNotifications";
import { startToolWatchSession } from "../src/features/tools/notifications/toolWatchSession";
import { deferred } from "./deferred";

jest.mock("../src/api/toolSubscriptions");

const getSubscriptions = jest.mocked(getToolNotificationSubscriptions);
const setSubscription = jest.mocked(setToolNotificationSubscription);

beforeEach(() => {
  jest.resetAllMocks();
});

function setup() {
  const listener = deferred<{ remove: () => void }>();
  let onToolAvailable: (toolName: string) => void = () => undefined;
  const notifications: ToolNotifications = {
    getToken: jest.fn().mockResolvedValue("fixture-token"),
    addListener(callback) {
      onToolAvailable = callback;
      return listener.promise;
    },
  };
  const onChange = jest.fn();
  return {
    session: startToolWatchSession(notifications, onChange),
    receive: (toolName: string) => onToolAvailable(toolName),
    listener,
    onChange,
  };
}

test("keeps newer edits when an earlier restoration resolves", async () => {
  const saved = deferred<string[]>();
  getSubscriptions.mockReturnValueOnce(saved.promise);
  setSubscription.mockResolvedValueOnce(true);
  const { session, onChange } = setup();

  const restoring = session.restore();
  await session.toggle("wrench");
  saved.resolve(["hammer"]);
  await restoring;

  expect(onChange).toHaveBeenLastCalledWith({
    watchedTools: new Set(["hammer", "wrench"]),
    pendingTools: new Set(),
  });
  session.stop();
});

test("sends one mutation for repeated presses and honors a delivered alert", async () => {
  const written = deferred<boolean>();
  setSubscription.mockReturnValueOnce(written.promise);
  const { session, receive, onChange } = setup();

  const first = session.toggle("wrench");
  await session.toggle("wrench");
  expect(setSubscription).toHaveBeenCalledTimes(1);
  receive("wrench");
  written.resolve(true);
  await first;

  expect(onChange).toHaveBeenLastCalledWith({
    watchedTools: new Set(),
    pendingTools: new Set(),
  });
  session.stop();
});

test("cancels updates and removes a listener initialized after teardown", async () => {
  const written = deferred<boolean>();
  setSubscription.mockReturnValueOnce(written.promise);
  const { session, listener, onChange } = setup();
  const pending = session.toggle("wrench");
  await Promise.resolve();
  session.stop();

  const remove = jest.fn();
  listener.resolve({ remove });
  written.resolve(true);
  await pending;

  expect(setSubscription.mock.calls[0][3].aborted).toBe(true);
  expect(remove).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledTimes(1);
});
