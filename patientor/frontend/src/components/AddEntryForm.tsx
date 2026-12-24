import { useState, type FormEvent } from "react";
import axios from "axios";
import {
  Alert,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from "@mui/material";

import { HealthCheckRating, type Diagnosis, type Entry } from "../types";
import entryService from "../services/entries";

interface Props {
  patientId: string;
  diagnoses: Diagnosis[];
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

  return issues.map(i =>
    `${i.path.join(".")}: ${i.message}`
  ).join(" ");
};

const AddEntryForm = ({
  patientId,
  diagnoses,
  onAdded,
  onCancel
}: Props) => {
  const [type, setType] = useState("HealthCheck");
  const [codes, setCodes] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    const fields = new FormData(event.currentTarget);

    const read = (name: string) =>
      String(fields.get(name) ?? "").trim();

    const base = {
      date: read("date"),
      description: read("description"),
      specialist: read("specialist"),
      diagnosisCodes: codes
    };

    setError("");
    setSaving(true);

    try {
      let entry: Entry;

      switch (type) {
        case "HealthCheck": {
          const rating = Object.values(HealthCheckRating).find(
            value => String(value) === read("healthCheckRating")
          );

          if (rating === undefined) {
            setError("Choose a health check rating.");
            return;
          }

          entry = await entryService.create(patientId, {
            ...base,
            type,
            healthCheckRating: rating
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

          if (endDate < startDate) {
            setError("Sick leave cannot end before it starts.");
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

        case "Hospital": {
          const date = read("dischargeDate");

          if (date < base.date) {
            setError("Discharge cannot be before admission.");
            return;
          }

          entry = await entryService.create(patientId, {
            ...base,
            type,
            discharge: {
              date,
              criteria: read("criteria")
            }
          });

          break;
        }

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

  const dateField = (
    name: string,
    label: string,
    required = true
  ) => (
    <TextField
      key={name}
      name={name}
      label={label}
      type="date"
      size="small"
      required={required}
      disabled={saving}
      slotProps={{ inputLabel: { shrink: true } }}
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

        {dateField("date", "Date")}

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

        <FormControl size="small" disabled={saving}>
          <InputLabel id="codes-label">
            Diagnosis codes
          </InputLabel>

          <Select<string[]>
            multiple
            labelId="codes-label"
            label="Diagnosis codes"
            value={codes}
            onChange={event => {
              const value = event.target.value;

              const selected = typeof value === "string"
                ? value.split(",")
                : value;

              setCodes(
                selected.filter(code =>
                  diagnoses.some(d => d.code === code)
                )
              );
            }}
            renderValue={selected => (
              <Stack
                direction="row"
                sx={{ gap: 0.5, flexWrap: "wrap" }}
              >
                {selected.map(code => (
                  <Chip key={code} label={code} size="small" />
                ))}
              </Stack>
            )}
          >
            {diagnoses.map(d => (
              <MenuItem
                key={d.code}
                value={d.code}
                sx={{ whiteSpace: "normal" }}
              >
                {d.code} — {d.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {type === "HealthCheck" && (
          <TextField
            select
            name="healthCheckRating"
            label="Health Check Rating"
            defaultValue={HealthCheckRating.Healthy}
            size="small"
            disabled={saving}
          >
            <MenuItem value={HealthCheckRating.Healthy}>
              0 — Healthy
            </MenuItem>

            <MenuItem value={HealthCheckRating.LowRisk}>
              1 — Low Risk
            </MenuItem>

            <MenuItem value={HealthCheckRating.HighRisk}>
              2 — High Risk
            </MenuItem>

            <MenuItem value={HealthCheckRating.CriticalRisk}>
              3 — Critical Risk
            </MenuItem>
          </TextField>
        )}

        {type === "OccupationalHealthcare" && (
          <>
            <TextField
              name="employerName"
              label="Employer name"
              size="small"
              required
              disabled={saving}
            />

            {dateField("startDate", "Sick leave start", false)}
            {dateField("endDate", "Sick leave end", false)}
          </>
        )}

        {type === "Hospital" && (
          <>
            {dateField("dischargeDate", "Discharge date")}

            <TextField
              name="criteria"
              label="Discharge criteria"
              size="small"
              required
              disabled={saving}
            />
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
