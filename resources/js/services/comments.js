import api from './api';

export function getComments(ticketId) {
    return api.get(`/tickets/${ticketId}/comments`);
}

export function addComment(ticketId, data) {
    return api.post(`/tickets/${ticketId}/comments`, data);
}
