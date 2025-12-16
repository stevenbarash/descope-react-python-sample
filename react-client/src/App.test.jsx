import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import React from "react";
import App from "./App";

vi.mock("@descope/react-sdk", () => ({
  useSession: () => ({ isAuthenticated: false, isSessionLoading: false }),
  useUser: () => ({ user: null, isUserLoading: false }),
  useDescope: () => ({ logout: vi.fn() }),
  getSessionToken: () => "",
  Descope: () => React.createElement("div", { "data-testid": "descope-flow" }),
}));

test("renders logged-out state", () => {
  render(React.createElement(App));
  expect(screen.getByText(/authentication basics/i)).toBeInTheDocument();
  expect(screen.getByTestId("descope-flow")).toBeInTheDocument();
});


