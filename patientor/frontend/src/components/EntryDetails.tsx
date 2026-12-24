import { Typography } from "@mui/material";
import type { Entry, HealthCheckRating } from "../types";

interface Props {
  entry: Entry;
}

const assertNever = (value: never): never => {
  throw new Error(`Unhandled entry: ${String(value)}`);
};

const ratings: Record<HealthCheckRating, {
  color: string;
  label: string;
}> = {
  0: { color: "green", label: "Healthy" },
  1: { color: "goldenrod", label: "Low risk" },
  2: { color: "orange", label: "High risk" },
  3: { color: "red", label: "Critical risk" }
};

const EntryDetails = ({ entry }: Props) => {
  switch (entry.type) {
    case "HealthCheck": {
      const rating = ratings[entry.healthCheckRating];

      return (
        <div>
          <Typography>
            <strong>Health check</strong>
          </Typography>

          <Typography>
            <span style={{ color: rating.color, fontSize: 24 }}>
              ♥
            </span>{" "}
            {rating.label}
          </Typography>
        </div>
      );
    }

    case "OccupationalHealthcare":
      return (
        <div>
          <Typography>
            <strong>Occupational healthcare</strong>
          </Typography>

          <Typography>
            Employer: {entry.employerName}
          </Typography>

          {entry.sickLeave && (
            <Typography>
              Sick leave: {entry.sickLeave.startDate}
              {" – "}
              {entry.sickLeave.endDate}
            </Typography>
          )}
        </div>
      );

    case "Hospital":
      return (
        <div>
          <Typography>
            <strong>Hospital</strong>
          </Typography>

          <Typography>
            Discharge date: {entry.discharge.date}
          </Typography>

          <Typography>
            Discharge criteria: {entry.discharge.criteria}
          </Typography>
        </div>
      );

    default:
      return assertNever(entry);
  }
};

export default EntryDetails;
