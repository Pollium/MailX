import { useEffect } from 'react';
import { useRequest } from 'alova/client';
import { healthApi } from '@/modules/health/api/api';

const POLL_MS = 30_000;

export const useHealthServices = () => {
    const req = useRequest(healthApi.services);
    useEffect(() => {
        const id = setInterval(() => void req.send(), POLL_MS);
        return () => clearInterval(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return req;
};

export const useHealthRspamd = () => {
    const req = useRequest(healthApi.rspamd);
    useEffect(() => {
        const id = setInterval(() => void req.send(), POLL_MS);
        return () => clearInterval(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return req;
};
