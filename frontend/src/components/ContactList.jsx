/**
 * ContactList Component
 * 
 * Displays available contacts and allows initiating encrypted chats
 */

import { Users, Shield, Clock, AlertTriangle } from 'lucide-react';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function ContactList({
  contacts,
  sessions,
  activeSessionId,
  onSelectContact
}) {
  const getSessionForContact = contactId => {
    return sessions.find(s => s.participantId === contactId);
  };
  const getSessionStatus = session => {
    if (!session) {
      return {
        label: 'No session',
        color: 'text-gray-400',
        icon: Clock
      };
    }
    switch (session.keyExchangeStatus) {
      case 'COMPLETE':
        return {
          label: 'Secure',
          color: 'text-green-600',
          icon: Shield
        };
      case 'PENDING':
        return {
          label: 'Key exchange...',
          color: 'text-yellow-600',
          icon: Clock
        };
      case 'FAILED':
        return {
          label: 'Failed',
          color: 'text-red-600',
          icon: AlertTriangle
        };
      default:
        return {
          label: 'Unknown',
          color: 'text-gray-400',
          icon: Clock
        };
    }
  };
  return /*#__PURE__*/_jsxs("div", {
    className: "h-full flex flex-col bg-white border-r border-gray-200",
    children: [/*#__PURE__*/_jsxs("div", {
      className: "p-4 border-b border-gray-200",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "flex items-center gap-2 mb-2",
        children: [/*#__PURE__*/_jsx(Users, {
          className: "text-gray-700",
          size: 20
        }), /*#__PURE__*/_jsx("h2", {
          className: "text-gray-900",
          children: "Contacts"
        })]
      }), /*#__PURE__*/_jsxs("p", {
        className: "text-xs text-gray-500",
        children: [contacts.length, " contact", contacts.length !== 1 ? 's' : '', " available"]
      })]
    }), /*#__PURE__*/_jsx("div", {
      className: "flex-1 overflow-y-auto",
      children: contacts.length === 0 ? /*#__PURE__*/_jsxs("div", {
        className: "p-8 text-center",
        children: [/*#__PURE__*/_jsx(Users, {
          className: "text-gray-300 mx-auto mb-3",
          size: 48
        }), /*#__PURE__*/_jsx("p", {
          className: "text-sm text-gray-500",
          children: "No contacts yet"
        }), /*#__PURE__*/_jsx("p", {
          className: "text-xs text-gray-400 mt-1",
          children: "Add contacts to start encrypted chats"
        })]
      }) : /*#__PURE__*/_jsx("div", {
        className: "divide-y divide-gray-100",
        children: contacts.map(contact => {
          const session = getSessionForContact(contact.id);
          const status = getSessionStatus(session);
          const isActive = session?.sessionId === activeSessionId;
          const StatusIcon = status.icon;
          return /*#__PURE__*/_jsxs("button", {
            onClick: () => onSelectContact(contact),
            className: `w-full p-4 text-left hover:bg-gray-50 transition-colors ${isActive ? 'bg-blue-50 border-l-4 border-blue-600' : ''}`,
            children: [/*#__PURE__*/_jsxs("div", {
              className: "flex items-start justify-between",
              children: [/*#__PURE__*/_jsx("div", {
                className: "flex-1",
                children: /*#__PURE__*/_jsxs("div", {
                  className: "flex items-center gap-2 mb-1",
                  children: [/*#__PURE__*/_jsx("div", {
                    className: "w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white",
                    children: contact.username.charAt(0).toUpperCase()
                  }), /*#__PURE__*/_jsxs("div", {
                    className: "flex-1",
                    children: [/*#__PURE__*/_jsx("h3", {
                      className: "text-gray-900",
                      children: contact.username
                    }), /*#__PURE__*/_jsxs("p", {
                      className: "text-xs text-gray-500",
                      children: ["ID: ", contact.id.substring(0, 12), "..."]
                    })]
                  })]
                })
              }), /*#__PURE__*/_jsxs("div", {
                className: `flex items-center gap-1 text-xs ${status.color}`,
                children: [/*#__PURE__*/_jsx(StatusIcon, {
                  size: 14
                }), /*#__PURE__*/_jsx("span", {
                  children: status.label
                })]
              })]
            }), session && /*#__PURE__*/_jsxs("div", {
              className: "mt-2 pl-12 text-xs text-gray-500 space-y-1",
              children: [/*#__PURE__*/_jsxs("div", {
                className: "flex justify-between",
                children: [/*#__PURE__*/_jsx("span", {
                  children: "Sent:"
                }), /*#__PURE__*/_jsxs("span", {
                  className: "font-mono",
                  children: [session.outgoingSequence, " msgs"]
                })]
              }), /*#__PURE__*/_jsxs("div", {
                className: "flex justify-between",
                children: [/*#__PURE__*/_jsx("span", {
                  children: "Received:"
                }), /*#__PURE__*/_jsxs("span", {
                  className: "font-mono",
                  children: [session.incomingSequence, " msgs"]
                })]
              })]
            })]
          }, contact.id);
        })
      })
    }), /*#__PURE__*/_jsx("div", {
      className: "p-4 border-t border-gray-200 bg-gray-50",
      children: /*#__PURE__*/_jsxs("div", {
        className: "flex items-center gap-2 text-xs text-gray-600",
        children: [/*#__PURE__*/_jsx(Shield, {
          className: "text-green-600",
          size: 16
        }), /*#__PURE__*/_jsx("span", {
          children: "All chats are end-to-end encrypted"
        })]
      })
    })]
  });
}