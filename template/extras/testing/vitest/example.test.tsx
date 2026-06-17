import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

function Hello() {
  return <h1>Hello, create-nextstack</h1>;
}

describe("Hello", () => {
  it("renders the heading", () => {
    render(<Hello />);
    expect(screen.getByRole("heading").textContent).toContain("create-nextstack");
  });
});
