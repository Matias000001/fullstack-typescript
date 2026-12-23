import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Typography } from "@mui/material";
import { Gender, type Patient } from "../types";
import patientService from "../services/patients";

const PatientPage = () => {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!id) {
      return;
    }

    let active = true;

    patientService.getById(id)
      .then(data => {
        if (active) {
          setPatient(data);
          setError(undefined);
        }
      })
      .catch(() => {
        if (active) {
          setError("Could not fetch patient information");
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (error) {
    return <p>{error}</p>;
  }

  if (!patient || patient.id !== id) {
    return <p>Loading...</p>;
  }

  const genderSymbol = {
    [Gender.Male]: "♂",
    [Gender.Female]: "♀",
    [Gender.Other]: "other"
  };

  return (
    <div>
      <Typography variant="h5" sx={{ marginBottom: 2 }}>
        {patient.name} {genderSymbol[patient.gender]}
      </Typography>

      <Typography>
        ssn: {patient.ssn}
      </Typography>

      <Typography>
        occupation: {patient.occupation}
      </Typography>

      <Typography>
        date of birth: {patient.dateOfBirth}
      </Typography>
    </div>
  );
};

export default PatientPage;
