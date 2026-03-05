/**
 * Form component for adding/editing expenses
 */

import { useState } from "react";
import { ExpenseFormData } from "../types";
import { TextField, SelectBox, Button, Modal } from "../vibes";
import { useExpenseForm } from "../hooks/useExpenseForm";

interface ExpenseFormProps {
  initialData?: Partial<ExpenseFormData>;
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  onCancel?: () => void;
  category_list: Array<{ id: number; name: string }>;
  onCreateCategory: (name: string) => Promise<{ id: number; name: string }>;
  submitLabel?: string;
}

const ADD_CATEGORY_VALUE = "__ADD_CATEGORY__";

export function ExpenseForm({
  initialData,
  onSubmit,
  onCancel,
  category_list,
  onCreateCategory,
  submitLabel = "Add Expense",
}: ExpenseFormProps) {
  const { formData, errors, isSubmitting, handleChange, handleSubmit } =
    useExpenseForm({
      initialData,
      onSubmit,
    });

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

  const formStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  };

  const buttonGroupStyle: React.CSSProperties = {
    display: "flex",
    gap: "0.5rem",
    marginTop: "0.5rem",
  };

  const categoryOptions = category_list.map((category) => ({
    value: category.name,
    label: category.name,
  }));

  const selectOptions = [
    ...categoryOptions,
    { value: ADD_CATEGORY_VALUE, label: "Add category" },
  ];

  const handleCategoryChange = (
    e: React.ChangeEvent<HTMLSelectElement>,
  ): void => {
    const value = e.target.value;
    if (value === ADD_CATEGORY_VALUE) {
      setIsCategoryModalOpen(true);
      return;
    }
    handleChange("category", value);
  };

  const handleCreateCategory = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    const name = newCategoryName.trim();
    if (!name) return;

    try {
      setIsCreatingCategory(true);
      const category = await onCreateCategory(name);
      handleChange("category", category.name);
      setNewCategoryName("");
      setIsCategoryModalOpen(false);
    } catch (error) {
      console.error("Failed to create category", error);
      alert("Failed to create category");
    } finally {
      setIsCreatingCategory(false);
    }
  };
 
  return (
    <>
      <form onSubmit={handleSubmit} style={formStyle}>
        <TextField
          label="Amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.amount}
          onChange={(e) => handleChange("amount", e.target.value)}
          error={errors.amount}
          fullWidth
          required
        />

        <TextField
          label="Description"
          type="text"
          placeholder="Enter description"
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          error={errors.description}
          fullWidth
          required
        />

        <SelectBox
          label="Category"
          options={selectOptions}
          value={formData.category}
          onChange={handleCategoryChange}
          error={errors.category}
          fullWidth
          required
        />

        <TextField
          label="Date"
          type="date"
          value={formData.date}
          onChange={(e) => handleChange("date", e.target.value)}
          error={errors.date}
          fullWidth
          required
        />

        <div style={buttonGroupStyle}>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            fullWidth
          >
            {isSubmitting ? "Submitting..." : submitLabel}
          </Button>
          {onCancel && (
            <Button
              type="button"
              variant="secondary"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>

      <Modal
        isOpen={isCategoryModalOpen}
        onClose={() => {
          if (!isCreatingCategory) {
            setIsCategoryModalOpen(false);
            setNewCategoryName("");
          }
        }}
        title="Add Category"
      >
        <form onSubmit={handleCreateCategory} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <TextField
            label="Category name"
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            required
            fullWidth
          />
          <div style={buttonGroupStyle}>
            <Button
              type="submit"
              variant="primary"
              disabled={isCreatingCategory}
            >
              {isCreatingCategory ? "Adding..." : "Add"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                if (!isCreatingCategory) {
                  setIsCategoryModalOpen(false);
                  setNewCategoryName("");
                }
              }}
              disabled={isCreatingCategory}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
