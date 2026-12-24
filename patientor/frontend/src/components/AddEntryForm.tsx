import { useState, type FormEvent } from "react";
import axios from "axios";
import {
  Alert,
  Button,
  MenuItem,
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

const errorMessage = (err: unknown): string => {
  const fallback = "Could not save the entry.";

  if (!axios.isAxiosError<{ error?: Issue[] | string }>(err)) {
    return fallback;
  }

  if (!err.response) {
    return "Could not reach the server.";
  }

  if (err.response.status === 404) {
    return "Patient not found.";
  }

  const issues = err.response.data?.error;

  if (typeof issues === "string") {
    return issues;
  }

  if (!Array.isArray(issues) || !issues.length) {
    return fallback;
  }

  return issues.map(({ path, message }) =>
    path[0] === "healthCheckRating"
      ? "Health check rating must be 0, 1, 2 or 3."
      : `${path.join(".")}: ${message}`
  ).join(" ");
};

const AddEntryForm = ({ patientId, onAdded, onCancel }: Props) => {
  const [type, setType] = useState("HealthCheck");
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
      .map(c => c.trim())
      .filter(Boolean);

    const base = {
      date: read("date"),
      description: read("description"),
      specialist: read("specialist"),
      diagnosisCodes: [...new Set(codes)]
    };

    setError("");
    setSaving(true);

    try {
      let entry: Entry;

      switch (type) {
        case "HealthCheck": {
          const rating = read("healthCheckRating");

          if (!rating || !Number.isFinite(Number(rating))) {
            setError("Health check rating must be 0, 1, 2 or 3.");
            return;
          }

          entry = await entryService.create(patientId, {
            ...base,
            type,
            healthCheckRating: Number(rating)
          });

          break;
        }

        case "OccupationalHealthcare": {
          const startDate = read("startDate");
          const endDate = read("endDate");

          if (Boolean(startDate) !== Boolean(endDate)) {
            setError("Enter both sick leave dates or leave both empty.");
            return;
          }

          entry = await entryService.create(patientId, {
            ...base,
            type,
            employerName: read("employerName"),
            ...(startDate ? { sickLeave: { startDate, endDate } } : {})
          });

          break;
        }

        case "Hospital":
          entry = await entryService.create(patientId, {
            ...base,
            type,
            discharge: {
              date: read("dischargeDate"),
              criteria: read("criteria")
            }
          });

          break;

        default:
          setError("Choose an entry type.");
          return;
      }

      onAdded(entry);
    } catch (err: unknown) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const field = (name: string, label: string, required = true) => (
    <TextField
      key={name}
      name={name}
      label={label}
      required={required}
      size="small"
      disabled={saving}
    />
  );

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
          New Entry
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}

        <TextField
          select
          label="Entry type"
          value={type}
          size="small"
          disabled={saving}
          onChange={event => {
            setType(event.target.value);
            setError("");
          }}
        >
          <MenuItem value="HealthCheck">
            Health Check
          </MenuItem>

          <MenuItem value="OccupationalHealthcare">
            Occupational Healthcare
          </MenuItem>

          <MenuItem value="Hospital">
            Hospital
          </MenuItem>
        </TextField>

        {field("date", "Date (YYYY-MM-DD)")}
        {field("description", "Description")}
        {field("specialist", "Specialist")}
        {field("diagnosisCodes", "Diagnosis Codes (comma-separated)", false)}

        {type === "HealthCheck" && (
          field("healthCheckRating", "Health Check Rating (0-3)")
        )}

        {type === "OccupationalHealthcare" && (
          <>
            {field("employerName", "Employer name")}
            {field("startDate", "Sick leave start (YYYY-MM-DD)", false)}
            {field("endDate", "Sick leave end (YYYY-MM-DD)", false)}
          </>
        )}

        {type === "Hospital" && (
          <>
            {field("dischargeDate", "Discharge date (YYYY-MM-DD)")}
            {field("criteria", "Discharge criteria")}
          </>
        )}

        <Stack direction="row" spacing={1}>
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
          >
            Add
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
