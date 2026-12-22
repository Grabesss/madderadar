describe('MaddeRadar E2E (Cypress)', () => {
  it('mutlu yol, hukuki uyarı, prompt injection savunması ve belirsizlik panelini doğrular', () => {
    cy.visit('/');
    cy.get('[data-testid="legal-disclaimer"]').should('contain.text', 'hukuki tavsiye vermez');
    cy.get('[data-testid="risk-score"]').invoke('text').then((t) => expect(Number(t)).to.be.greaterThan(50));
    cy.get('[data-testid="report-view"]').should('contain.text', 'automatically renew');

    cy.get('[data-testid="sample-injection-trap"]').click();
    cy.get('[data-testid="injection-alert"]').should('be.visible');

    cy.get('[data-testid="sample-ambiguous"]').click();
    cy.get('[data-testid="uncertainty-box"]').should('be.visible');
  });
});
