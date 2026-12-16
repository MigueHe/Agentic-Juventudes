// config.js — Configuración del widget de chat de la demo Juventudes GTO.
// Se separa del HTML para cambiar endpoint o contact flow sin tocar la página.
//
// chatEndpoint: output ChatEndpoint del stack SAM demojuventudes-dev (Lambda demojuventudes-dev).
// contactFlowId: contact flow Juventudes-Inbound-Flow -> Agentic CX demo-becas-agente.
window.DEMO_CONFIG = {
  chatEndpoint: "https://n44zq27nm0.execute-api.us-east-1.amazonaws.com/",
  instanceId: "37795669-1f0e-4e56-8f8b-7b1523bdff60",
  contactFlowId: "ecd11d35-4652-403b-99bf-dc3a1aa5bb0b",
  region: "us-east-1",
  languageCode: "es-MX",
  displayName: "Joven",
};
