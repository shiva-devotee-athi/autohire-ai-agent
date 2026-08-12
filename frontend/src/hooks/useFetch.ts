"use client";
import React, { useEffect, useState } from "react";

const useFetch = <T = unknown>(url: string) => {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!url) {
      setData(null);
      setError(null);
      setIsLoading(false);
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    const fetchUrl = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const res = await fetch(url, { signal });
        if (!res.ok) {
          throw new Error(`HTTP Error! Status: ${res.status}`);
        }
        const response = await res.json();
        setData(response);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortController") {
          return;
        }
        setError(
          error instanceof Error
            ? error
            : new Error(`An unknown error occurred`),
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchUrl();
    return () => {
      controller.abort();
    };
  }, [url]);

  return { data, error, isLoading };
};

export default useFetch;
