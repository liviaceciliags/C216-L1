import { describe, expect, it } from "vitest";
import { validateItem } from "../../src/validation";

describe("validateItem", () => {
  it.each(["", " ", "\t\n"])("rejeita nome em branco: %j", (name) => {
    expect(validateItem({ name, description: "" }).errors.name).toBeDefined();
  });
  it("aceita o limite e rejeita nomes maiores", () => {
    expect(
      validateItem({ name: "a".repeat(100), description: "" }).errors,
    ).toEqual({});
    expect(
      validateItem({ name: "a".repeat(101), description: "" }).errors.name,
    ).toBeDefined();
  });
  it("normaliza espaços e aceita descrição opcional", () => {
    expect(validateItem({ name: " Livro ", description: "  " }).values).toEqual(
      { name: "Livro", description: "" },
    );
  });
  it("rejeita nome vazio ou só com espaços", () => {
    const { errors } = validateItem({ name: "   ", description: "" });
    expect(errors.name).toBeDefined();
  });
});
