import api from './api';

export function getTickets(params = {}) {
    return api.get('/tickets', params);
}

export function getTicket(id) {
    return api.get(`/tickets/${id}`);
}

export function createTicket(data) {
    return api.post('/tickets', data);
}

export function updateTicket(id, data) {
    return api.put(`/tickets/${id}`, data);
}

export function deleteTicket(id) {
    return api.delete(`/tickets/${id}`);
}
