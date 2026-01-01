import { describe, it, expect, vi } from "vitest";
import { waitFor } from "@testing-library/react";
import { renderHook, act } from "@testing-library/react";
import { AntlerRoot } from "../src/context/antler-context";
import { useForm } from "../src/hooks/use-form";
import { ReactNode } from "react";
import { FormStoreConfig } from "@antler/core";

interface WrapperProps {
  children: ReactNode;
}

const createWrapper = <T,>(config: FormStoreConfig<T>) => {
  return ({ children }: WrapperProps) => <AntlerRoot config={config}>{children}</AntlerRoot>;
};

describe("useForm", () => {
  it("should return form utilities and store", () => {
    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({ initialValues: {} }),
    });

    expect(result.current.store).toBeDefined();
    expect(result.current.submit).toBeDefined();
    expect(result.current.reset).toBeDefined();
    expect(result.current.validate).toBeDefined();
    expect(result.current.isValid).toBeDefined();
    expect(result.current.isDirty).toBeDefined();
  });

  it("should call onSubmit when submit is called", async () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({
        initialValues: { name: "John" },
        onSubmit,
      }),
    });

    await act(async () => {
      await result.current.submit();
    });

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ name: "John" });
  });

  it("should validate before submitting", async () => {
    const onSubmit = vi.fn();
    const validate = vi.fn(() => ({ email: "Email is required" }));

    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({
        initialValues: { email: "" },
        onSubmit,
        validate,
      }),
    });

    await act(async () => {
      try {
        await result.current.submit();
      } catch (error) {
        // Expected to fail validation
      }
    });

    expect(validate).toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("should not call onSubmit if validation fails", async () => {
    const onSubmit = vi.fn();
    const validate = vi.fn(() => ({
      username: "Username is required",
      password: "Password is required",
    }));

    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({
        initialValues: { username: "", password: "" },
        onSubmit,
        validate,
      }),
    });

    let error: unknown = null;
    await act(async () => {
      try {
        await result.current.submit();
      } catch (e) {
        error = e as Error;
      }
    });

    expect(error).toBeDefined();
    expect((error as Error).message).toBe("Form validation failed");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("should reset form to initial values", () => {
    const { result } = renderHook(() => useForm<{ name: string }>(), {
      wrapper: createWrapper({ initialValues: { name: "John" } }),
    });

    act(() => {
      result.current.store.setValue("name", "Jane");
    });

    expect(result.current.store.getValue("name")).toBe("Jane");

    act(() => {
      result.current.reset();
    });

    expect(result.current.store.getValue("name")).toBe("John");
  });

  it("should reset errors when form is reset", () => {
    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({ initialValues: { email: "" } }),
    });

    act(() => {
      result.current.store.setError("email", "Invalid email");
    });

    expect(result.current.store.getError("email")).toBe("Invalid email");

    act(() => {
      result.current.reset();
    });

    expect(result.current.store.getError("email")).toBeUndefined();
  });

  it("should reset touched state when form is reset", () => {
    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({ initialValues: { name: "" } }),
    });

    act(() => {
      result.current.store.setTouched("name", true);
    });

    expect(result.current.store.getTouched("name")).toBe(true);

    act(() => {
      result.current.reset();
    });

    expect(result.current.store.getTouched("name")).toBe(false);
  });

  it("should validate the form and return validation result", async () => {
    const validate = vi.fn(() => ({}));

    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({
        initialValues: { name: "John" },
        validate,
      }),
    });

    let isValid = false;
    await act(async () => {
      isValid = await result.current.validate();
    });

    expect(validate).toHaveBeenCalled();
    expect(isValid).toBe(true);
  });

  it("should return false when validation fails", async () => {
    const validate = vi.fn(() => ({ email: "Email is invalid" }));

    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({
        initialValues: { email: "invalid" },
        validate,
      }),
    });

    let isValid = true;
    await act(async () => {
      isValid = await result.current.validate();
    });

    expect(isValid).toBe(false);
  });

  it("should check if form is valid", () => {
    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({ initialValues: { name: "" } }),
    });

    expect(result.current.isValid()).toBe(true);

    act(() => {
      result.current.store.setError("name", "Name is required");
    });

    expect(result.current.isValid()).toBe(false);

    act(() => {
      result.current.store.setError("name", undefined);
    });

    expect(result.current.isValid()).toBe(true);
  });

  it("should check if form is dirty", () => {
    const { result } = renderHook(() => useForm<{ name: string }>(), {
      wrapper: createWrapper({ initialValues: { name: "John" } }),
    });

    expect(result.current.isDirty()).toBe(false);

    act(() => {
      result.current.store.setValue("name", "Jane");
    });

    expect(result.current.isDirty()).toBe(true);

    act(() => {
      result.current.store.setValue("name", "John");
    });

    expect(result.current.isDirty()).toBe(false);
  });

  it("should provide access to the form store", () => {
    const { result } = renderHook(() => useForm<{ age: number }>(), {
      wrapper: createWrapper({ initialValues: { age: 25 } }),
    });

    expect(result.current.store.getValue("age")).toBe(25);

    act(() => {
      result.current.store.setValue("age", 30);
    });

    expect(result.current.store.getValue("age")).toBe(30);
  });

  it("should maintain stable function references", () => {
    const { result, rerender } = renderHook(() => useForm(), {
      wrapper: createWrapper({ initialValues: {} }),
    });

    const firstSubmit = result.current.submit;
    const firstReset = result.current.reset;
    const firstValidate = result.current.validate;
    const firstIsValid = result.current.isValid;
    const firstIsDirty = result.current.isDirty;

    rerender();

    expect(result.current.submit).toBe(firstSubmit);
    expect(result.current.reset).toBe(firstReset);
    expect(result.current.validate).toBe(firstValidate);
    expect(result.current.isValid).toBe(firstIsValid);
    expect(result.current.isDirty).toBe(firstIsDirty);
  });

  it("should handle async validation", async () => {
    const validate = vi.fn(async (values: { email: string }): Promise<Record<string, string>> => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      return values.email ? {} : { email: "Email is required" };
    });

    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({
        initialValues: { email: "" },
        validate,
      }),
    });

    let isValid = true;
    await act(async () => {
      isValid = await result.current.validate();
    });

    expect(isValid).toBe(false);

    act(() => {
      result.current.store.setValue("email", "test@example.com");
    });

    await act(async () => {
      isValid = await result.current.validate();
    });

    expect(isValid).toBe(true);
  });

  it("should handle async onSubmit", async () => {
    const onSubmit = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });

    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({
        initialValues: { data: "test" },
        onSubmit,
      }),
    });

    await act(async () => {
      await result.current.submit();
    });

    expect(onSubmit).toHaveBeenCalledWith({ data: "test" });
  });

  it("should update submitCount after successful submission", async () => {
    const onSubmit = vi.fn();

    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({
        initialValues: { name: "John" },
        onSubmit,
      }),
    });

    expect(result.current.store.getState().submitCount).toBe(0);

    await act(async () => {
      await result.current.submit();
    });

    expect(result.current.store.getState().submitCount).toBe(1);

    await act(async () => {
      await result.current.submit();
    });

    expect(result.current.store.getState().submitCount).toBe(2);
  });

  it("should set isSubmitting during submission", async () => {
    let isSubmittingDuringCallback = false;

    const onSubmit = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });

    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({
        initialValues: {},
        onSubmit,
      }),
    });

    const submitPromise = act(async () => {
      const promise = result.current.submit();
      // Check isSubmitting immediately after calling submit
      await waitFor(() => {
        isSubmittingDuringCallback = result.current.store.getState().isSubmitting;
      });
      await promise;
    });

    await submitPromise;

    expect(isSubmittingDuringCallback).toBe(true);
    expect(result.current.store.getState().isSubmitting).toBe(false);
  });

  it("should handle errors during submission", async () => {
    const error = new Error("Submission failed");
    const onSubmit = vi.fn(async () => {
      throw error;
    });

    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({
        initialValues: {},
        onSubmit,
      }),
    });

    let caughtError: Error | null = null;
    await act(async () => {
      try {
        await result.current.submit();
      } catch (e) {
        caughtError = e as Error;
      }
    });

    expect(caughtError).toBe(error);
    expect(result.current.store.getState().isSubmitting).toBe(false);
  });

  it("should work with complex nested form values", async () => {
    interface FormValues {
      user: {
        profile: {
          firstName: string;
          lastName: string;
        };
        settings: {
          notifications: boolean;
        };
      };
    }

    const onSubmit = vi.fn();

    const { result } = renderHook(() => useForm<FormValues>(), {
      wrapper: createWrapper({
        initialValues: {
          user: {
            profile: { firstName: "John", lastName: "Doe" },
            settings: { notifications: true },
          },
        },
        onSubmit,
      }),
    });

    expect(result.current.store.getValue("user.profile.firstName")).toBe("John");

    act(() => {
      result.current.store.setValue("user.profile.firstName", "Jane");
    });

    expect(result.current.isDirty()).toBe(true);

    await act(async () => {
      await result.current.submit();
    });

    expect(onSubmit).toHaveBeenCalledWith({
      user: {
        profile: { firstName: "Jane", lastName: "Doe" },
        settings: { notifications: true },
      },
    });
  });

  it("should handle validation without validate function", async () => {
    const { result } = renderHook(() => useForm(), {
      wrapper: createWrapper({
        initialValues: { name: "John" },
      }),
    });

    let isValid = false;
    await act(async () => {
      isValid = await result.current.validate();
    });

    expect(isValid).toBe(true);
  });
});
