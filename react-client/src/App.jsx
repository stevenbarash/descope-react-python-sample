import { useDescope, useSession, useUser } from "@descope/react-sdk";
import { Descope, getSessionToken } from "@descope/react-sdk";
import { useCallback, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

function App() {
  // Flow ID is configurable so external users can point this sample at their own Descope Flow.
  // Defaults to the quickstart's flow: "sign-up-or-in".
  const descopeFlowId = import.meta.env.VITE_DESCOPE_FLOW_ID || "sign-up-or-in";

  const { isAuthenticated, isSessionLoading, sessionToken } = useSession();
  const [protected_data, setProtectData] = useState("");
  const [protected_data_fetched, setProtectDataState] = useState(false);
  const [isCallingPrivate, setIsCallingPrivate] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  // user: user object with all the user details such as email, name etc.
  // isUserLoading: boolean - Use this for showing loading screens while objects are being loaded
  const { user, isUserLoading } = useUser();

  // logout - call logout to logout the user (deletes all session state)
  const { logout } = useDescope();
  const handleLogout = useCallback(async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      // Important: call logout() without passing the click event
      await logout();
    } catch (err) {
      console.error("Logout failed", err);
    } finally {
      setProtectData("");
      setProtectDataState(false);
      setIsLoggingOut(false);
    }
  }, [isLoggingOut, logout]);

  const fetch_private = useCallback(async () => {
    if (!isAuthenticated || isSessionLoading || isUserLoading) return;
    if (isCallingPrivate) return;
    setIsCallingPrivate(true);

    const token = sessionToken || getSessionToken();
    if (!token) {
      setProtectData(
        "Missing session token. If your Descope project is configured to manage session tokens in httpOnly cookies, the token won't be accessible to the frontend. This sample sends the session token as an Authorization: Bearer header (per the Descope quickstart), so cookie-based sessions will require a different approach."
      );
      setProtectDataState(true);
      setIsCallingPrivate(false);
      return;
    }

    try {
      const resp = await fetch("/protected", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await resp.json().catch(() => ({}));
      console.debug("/protected response", {
        status: resp.status,
        ok: resp.ok,
        message: data?.message,
        hint: data?.hint,
      });
      if (!resp.ok) {
        const baseMsg =
          data?.message ||
          `Request failed with ${resp.status} ${resp.statusText}`;
        const hint = data?.hint ? `\n\n${data.hint}` : "";
        const msg = `${baseMsg} (HTTP ${resp.status})${hint}`;
        setProtectData(msg);
        setProtectDataState(true);
        return;
      }
      setProtectData(data?.message ?? "Success");
      setProtectDataState(true);
    } catch (err) {
      console.error("Failed to fetch protected data", err);
      setProtectData("Network error while calling /protected");
      setProtectDataState(true);
    } finally {
      setIsCallingPrivate(false);
    }
  }, [
    isAuthenticated,
    isCallingPrivate,
    isSessionLoading,
    isUserLoading,
    sessionToken,
  ]);

  const isBusy = isSessionLoading || isUserLoading;
  const displayName =
    user?.name ||
    user?.givenName ||
    user?.email ||
    (isAuthenticated ? "Signed in" : "Guest");
  const userEmail = user?.email || "";

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/40 px-4 py-10">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="min-w-0">

            <div className="truncate text-xl font-semibold tracking-tight">
            Descope React + Python Sample App
            </div>
          </div>
          <Badge variant={isAuthenticated ? "default" : "secondary"}>
            {isBusy
              ? "Loading…"
              : isAuthenticated
                ? "Authenticated"
                : "Logged out"}
          </Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span className="truncate">{displayName}</span>
              {isAuthenticated && (
                <Badge variant="outline" className="shrink-0">
                  Session active
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              {isAuthenticated
                ? userEmail
                  ? `Signed in as ${userEmail}.`
                  : "Signed in."
                : "Sign in to get a session, then call the protected API endpoint."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {isBusy && (
              <div className="rounded-md border bg-background/60 px-3 py-2 text-sm text-muted-foreground">
                Loading session…
              </div>
            )}

            {!isAuthenticated && !isBusy && (
              <div className="rounded-lg border bg-background p-3">
                <div className="mb-2 text-sm font-medium text-muted-foreground">
                  Sign in
                </div>
                <Descope
                  flowId={descopeFlowId}
                  onSuccess={(e) => console.log(e.detail.user)}
                  onError={() => console.log("Could not log in!")}
                />
              </div>
            )}

            {isAuthenticated && !isBusy && (
              <>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Button onClick={fetch_private} disabled={isCallingPrivate}>
                    {isCallingPrivate
                      ? "Calling /protected…"
                      : "Call private endpoint"}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                  >
                    {isLoggingOut ? "Logging out…" : "Logout"}
                  </Button>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="text-sm font-medium">Response</div>
                  <div className="rounded-lg border bg-muted/40 p-3 text-sm leading-relaxed">
                    {protected_data_fetched ? (
                      protected_data ? (
                        protected_data
                      ) : (
                        <span className="text-muted-foreground">
                          Empty response.
                        </span>
                      )
                    ) : (
                      <span className="text-muted-foreground">
                        Call the private endpoint to see the result.
                      </span>
                    )}
                  </div>
                </div>
              </>
            )}
          </CardContent>

          <CardFooter className="justify-between">
            <div className="text-xs text-muted-foreground">
              Endpoint: <span className="font-mono">GET /protected</span>
            </div>
            {!isAuthenticated ? (
              <div className="text-xs text-muted-foreground">
                Flow: <span className="font-mono">{descopeFlowId}</span>
              </div>
            ) : null}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export default App;


