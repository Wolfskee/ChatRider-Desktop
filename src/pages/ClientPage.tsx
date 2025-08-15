'use client';
import fetcher from '@/lib/apiFetcher';
import { useEffect } from 'react';
import useSWR from 'swr';

export default function ClientPage() {

    // Example of fetch clients from backend
    const { data, error, isLoading } = useSWR("/api/clients", fetcher);

    useEffect(() => {
        console.log(data);
    }, [data]);

    if (error) {
        console.error(error);
        return <p>Error loading clients</p>;
    }

    if (isLoading) {
        return <p>Loading...</p>;
    }

    return (
        <div className="w-full h-full justify-center items-center flex">
            Client page
        </div>
    );
}