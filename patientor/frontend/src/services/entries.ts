import axios from "axios";
import { apiBaseUrl } from "../constants";
import type { Entry } from "../types";

type HealthCheck = Extract<Entry, { type: "HealthCheck" }>;

type HealthCheckInput = Omit<HealthCheck, "id" | "healthCheckRating"> & {
  healthCheckRating: number;
};

const create = async (patientId: string, entry: HealthCheckInput) => {
  const { data } = await axios.post<HealthCheck>(
    `${apiBaseUrl}/patients/${patientId}/entries`,
    entry
  );

  return data;
};

export default { create };
