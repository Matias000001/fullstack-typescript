import axios from "axios";
import { apiBaseUrl } from "../constants";
import type { Entry } from "../types";

type EntryInput<T = Entry> = T extends { type: "HealthCheck" }
  ? Omit<T, "id" | "healthCheckRating"> & { healthCheckRating: number }
  : Omit<T, "id">;

const create = async (patientId: string, entry: EntryInput) => {
  const { data } = await axios.post<Entry>(
    `${apiBaseUrl}/patients/${patientId}/entries`,
    entry
  );

  return data;
};

export default { create };
