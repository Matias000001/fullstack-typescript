import { useState, type FormEvent } from "react";
import axios from "axios";
import {
  Alert,
  Button,
  Stack,
  TextField,
  Typography
} from "@mui/material";

import type { Entry } from "../types";
import entryService from "../services/entries";

interface Props {
  patientId: string;
  onAdded: (entry: Entry) => void;
  onCancel: () => void;
}

interface Issue {
  path: (string | number)[];
  message: string;
}

const errorMessage = (error: unknown): string => {
  const fallback = "Could not save the entry. Please try again.";

  if (!axios.isAxiosError<{ error?: Issue[] | string }>(error)) {
    return fallback;
  }

  if (!error.response) {
    return "Could not reach the server.";
  }

  if (error.response.status === 404) {
    return "Patient not found.";
  }

  const issues = error.response.data?.error;

  if (typeof issues === "string") {
    return issues;
  }

  if (!Array.isArray(issues) || issues.length === 0) {
    return fallback;
  }

  return issues.map(({ path, message }) => {
    switch (path[0]) {
      case "healthCheckRating":
        return "Health check rating must be 0, 1, 2 or 3.";
      case "date":
        return "Enter a valid date in YYYY-MM-DD format.";
      case "description":
        return "Enter a description.";
      case "specialist":
        return "Enter the specialist's name.";
      default:
        return `${path.join(".")}: ${message}`;
    }
  }).join(" ");
};

const AddEntryForm = ({ patientId, onAdded, onCancel }: Props) => {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    const fields = new FormData(event.currentTarget);

    const read = (name: string) =>
      String(fields.get(name) ?? "").trim();

    const codes = read("diagnosisCodes")
      .split(",")
      .map(code => code.trim())
      .filter(Boolean);

    const rating = read("healthCheckRating");

    if (!rating || !Number.isFinite(Number(rating))) {
      setError("Health check rating must be 0, 1, 2 or 3.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const entry = await entryService.create(patientId, {
        type: "HealthCheck",
        date: read("date"),
        description: read("description"),
        specialist: read("specialist"),
        healthCheckRating: Number(rating),
        diagnosisCodes: [...new Set(codes)]
      });

      onAdded(entry);
    } catch (err: unknown) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack
        spacing={2}
        sx={{
          my: 3,
          p: 2,
          border: "1px dashed",
          borderRadius: 1
        }}
      >
        <Typography variant="h6">
          New HealthCheck Entry
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}

        <TextField
          name="date"
          label="Date"
          placeholder="YYYY-MM-DD"
          size="small"
          required
          disabled={saving}
        />

        <TextField
          name="description"
          label="Description"
          size="small"
          required
          disabled={saving}
        />

        <TextField
          name="specialist"
          label="Specialist"
          size="small"
          required
          disabled={saving}
        />

        <TextField
          name="healthCheckRating"
          label="Health Check Rating (0-3)"
          size="small"
          required
          disabled={saving}
        />

        <TextField
          name="diagnosisCodes"
          label="Diagnosis Codes (comma-separated)"
          placeholder="L20, Z74.3"
          size="small"
          disabled={saving}
        />

        <Stack direction="row" spacing={1}>
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
          >
            {saving ? "Saving..." : "Add"}
          </Button>

          <Button
            type="button"
            variant="outlined"
            disabled={saving}
            onClick={onCancel}
          >
            Cancel
          </Button>
        </Stack>
      </Stack>
    </form>
  );
};

export default AddEntryForm;
