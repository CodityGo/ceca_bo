/// Recorrido del back office contra el backend local con `npm run seed:demo`.
///   npx cypress run
/// Para otro entorno: CYPRESS_ADMIN_EMAIL=… CYPRESS_ADMIN_PASSWORD=…
const email = (Cypress.env('ADMIN_EMAIL') as string) || 'admin@cerca.test'
const password = (Cypress.env('ADMIN_PASSWORD') as string) || 'Cerca2026'

const login = () => {
  cy.visit('/login')
  cy.get('#email').type(email)
  cy.get('#password').type(password, { log: false })
  cy.get('[data-cy=login-submit]').click()
  cy.location('pathname').should('eq', '/')
}

/// El diálogo mueve el foco al abrirse: escribir antes de que termine pierde letras.
const dialogReady = () => {
  cy.get('.p-dialog-leave-active, .p-dialog-enter-active').should('not.exist')
  cy.get('.p-dialog').should('have.length', 1)
}

const PAGES: [string, string][] = [
  ['/usuarios', 'Usuarios'],
  ['/profesionales', 'Profesionales'],
  ['/solicitudes', 'Solicitudes'],
  ['/pagos', 'Pagos de clientes'],
  ['/liquidaciones', 'Liquidaciones'],
  ['/notificaciones', 'Notificaciones y correo'],
  ['/contacto', 'Contacto'],
  ['/servicios', 'Servicios y formularios'],
  ['/documentos-generales', 'Documentos generales'],
  ['/textos', 'Textos'],
  ['/catalogo/banners', 'Banners'],
  ['/catalogo/tour', 'Bienvenida del app'],
  ['/catalogo/landing', 'Bloques de la landing'],
  ['/catalogo/legales', 'Documentos legales'],
  ['/parametros', 'Parámetros'],
  ['/versiones', 'Versiones del app'],
  ['/catalogo/bancos', 'Bancos'],
  ['/catalogo/medios-de-pago', 'Medios de pago'],
  ['/catalogo/tipos-de-documento', 'Tipos de documento'],
  ['/actividad', 'Actividad'],
]

describe('Back office', () => {
  it('el ojito muestra y oculta la contraseña', () => {
    cy.visit('/login')
    cy.get('#password').type('secreta').should('have.attr', 'type', 'password')
    cy.get('[data-cy=password-toggle]').click()
    cy.get('#password').should('have.attr', 'type', 'text')
    cy.get('[data-cy=password-toggle]').click()
    cy.get('#password').should('have.attr', 'type', 'password')
  })

  it('sin sesión manda al login', () => {
    cy.visit('/usuarios')
    cy.location('pathname').should('eq', '/login')
  })

  it('una cuenta que no es de administrador no entra', () => {
    cy.visit('/login')
    cy.get('#email').type('usuario@cerca.test')
    cy.get('#password').type('Cerca2026')
    cy.get('[data-cy=login-submit]').click()
    cy.get('.p-toast-message').should('contain.text', 'no tiene acceso')
    cy.location('pathname').should('eq', '/login')
  })

  it('entra, ve el tablero y recorre todos los módulos sin errores', () => {
    login()
    cy.get('h1').should('contain.text', 'Tablero')
    cy.get('canvas').should('have.length', 2)
    cy.screenshot('tablero', { capture: 'fullPage' })
    for (const [path, title] of PAGES) {
      cy.visit(path)
      cy.get('h1').should('contain.text', title)
      cy.get('.page-loader').should('not.exist')
      cy.get('.p-datatable-mask').should('not.exist')
      cy.get('.p-toast-message-error').should('not.exist')
      cy.screenshot(path.slice(1).replaceAll('/', '-'))
    }
  })

  it('abre el detalle de una solicitud y de un profesional', () => {
    login()
    cy.visit('/solicitudes')
    cy.get('tbody a').first().click()
    cy.contains('Lo que se pidió')
    cy.screenshot('solicitud', { capture: 'fullPage' })
    cy.visit('/profesionales')
    cy.get('tbody a').first().click()
    cy.contains('Cuenta de pago')
    cy.screenshot('profesional', { capture: 'fullPage' })
  })

  it('crea, edita y elimina un banco, y queda en la actividad', () => {
    login()
    cy.visit('/catalogo/bancos')
    cy.get('[data-cy=catalog-new]').click()
    dialogReady()
    cy.get('#field-name').type('Banco de prueba')
    cy.get('[data-cy=catalog-save]').click()
    cy.contains('[data-cy=catalog-row]', 'Banco de prueba').within(() =>
      cy.get('[data-cy=catalog-edit]').click(),
    )
    dialogReady()
    cy.get('#field-name').should('have.value', 'Banco de prueba')
    cy.get('#field-name').clear()
    cy.get('#field-name').type('Banco editado')
    cy.get('[data-cy=catalog-save]').click()
    cy.contains('[data-cy=catalog-row]', 'Banco editado').within(() =>
      cy.get('[aria-label=Eliminar]').click(),
    )
    cy.get('.p-confirmdialog-accept-button').click()
    cy.contains('[data-cy=catalog-row]', 'Banco editado').should('not.exist')
    cy.visit('/actividad')
    cy.contains('Catálogo y contenido')
  })

  it('edita las preguntas de un servicio y un parámetro', () => {
    login()
    cy.visit('/servicios')
    cy.contains('a', 'Formularios').click()
    cy.location('pathname').should('match', /servicios\/.+/)
    cy.contains('Paso 1')
    cy.get('[data-cy=catalog-edit]').first().click()
    dialogReady()
    cy.screenshot('pregunta')
    cy.get('[data-cy=catalog-save]').click()
    cy.get('.p-toast-message-success').should('be.visible')

    cy.visit('/parametros')
    cy.get('[data-cy=save-requests]').should('be.disabled')
    cy.get('[data-cy=save-requests]')
      .parents('form')
      .find('input')
      .first()
      .then(($input) => {
        // Otro valor cada vez: con el mismo no habría nada que guardar.
        const next = $input.val() === '7' ? '15' : '7'
        cy.wrap($input).type(`{selectall}${next}`).blur()
      })
    cy.get('[data-cy=save-requests]').click()
    cy.get('.p-toast-message-success').should('be.visible')
    cy.get('[data-cy=save-requests]').should('be.disabled')
  })
})
