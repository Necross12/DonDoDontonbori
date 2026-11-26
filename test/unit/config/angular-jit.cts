// Sin este transformador, el compilador JIT no reconoce input() ni input.required().
const { angularJitApplicationTransform } = require('@angular/compiler-cli');

exports.name = 'angular-jit';
exports.version = 1;
exports.factory = ({ program }) => angularJitApplicationTransform(program);
