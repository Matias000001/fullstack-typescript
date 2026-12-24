import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Alert, Box, Button, Typography } from "@mui/material";

import {
  Gender,
  type Diagnosis,
  type Entry,
  type Patient
} from "../types";

import patientService from "../services/patients";
import EntryDetails from "./EntryDetails";
import AddEntryForm from "./AddEntryForm";

interface Props {
  diagnoses: Diagnosis[];
}

const genderSymbol = {
  [Gender.Male]: "♂",
  [Gender.Female]: "♀",
  [Gender.Other]: "other"
};

const PatientRecord = ({ id, diagnoses }: Props & { id: string }) => {
  const [patient, setPatient] = useState<Patient>();
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    let active = true;

    patientService.getById(id)
      .then(data => {
        if (active) {
          setPatient(data);
        }
      })
      .catch(() => {
        if (active) {
          setError("Could not fetch patient information.");
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleAdded = (entry: Entry) => {
    setPatient(current => current && {
      ...current,
      entries: [...(current.entries ?? []), entry]
    });

    setFormOpen(false);
  };

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!patient) {
    return <p>Loading...</p>;
  }

  return (
    <div>
      <Typography variant="h5" sx={{ mb: 2 }}>
        {patient.name} {genderSymbol[patient.gender]}
      </Typography>

      <Typography>ssn: {patient.ssn}</Typography>
      <Typography>occupation: {patient.occupation}</Typography>
      <Typography>date of birth: {patient.dateOfBirth}</Typography>

      {formOpen ? (
        <AddEntryForm
          patientId={patient.id}
          diagnoses={diagnoses}
          onAdded={handleAdded}
          onCancel={() => setFormOpen(false)}
        />
      ) : (
        <Button
          variant="contained"
          sx={{ mt: 2 }}
          onClick={() => setFormOpen(true)}
        >
          Add New Entry
        </Button>
      )}

      <h3>entries</h3>

      {patient.entries?.map(entry => (
        <Box
          key={entry.id}
          sx={{
            border: "1px solid black",
            borderRadius: 2,
            p: 2,
            mb: 2
          }}
        >
          <Typography>
            <strong>{entry.date}</strong>
          </Typography>

          <Typography sx={{ fontStyle: "italic", mb: 1 }}>
            {entry.description}
          </Typography>

          <EntryDetails entry={entry} />

          {entry.diagnosisCodes && entry.diagnosisCodes.length > 0 && (
            <ul>
              {entry.diagnosisCodes.map(code => (
                <li key={code}>
                  {code} {diagnoses.find(d => d.code === code)?.name}
                </li>
              ))}
            </ul>
          )}

          <Typography sx={{ mt: 1 }}>
            Diagnosed by {entry.specialist}
          </Typography>
        </Box>
      ))}
    </div>
  );
};

const PatientPage = ({ diagnoses }: Props) => {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return <Alert severity="error">Missing patient ID.</Alert>;
  }

  return (
    <PatientRecord key={id} id={id} diagnoses={diagnoses} />
  );
};

export default PatientPage;
