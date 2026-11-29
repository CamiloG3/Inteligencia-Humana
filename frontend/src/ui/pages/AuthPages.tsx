import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSession } from '@/application/SessionContext';
import { useAction } from '@/application/useAsync';
import { useCatalog } from '@/application/useCatalog';
import { isInstitutionalEmail } from '@/domain/rules';
import { usingMock } from '@/infrastructure/container';
import { DEMO_EMAIL } from '@/infrastructure/mock/seed';
import { Button, Notice, SelectField, TextField } from '@/ui/components/controls';
import s from './AuthPages.module.css';

const FACULTIES = [
  'Artes', 'Ciencias', 'Ciencias Agrarias', 'Ciencias Económicas', 'Ciencias Humanas',
  'Derecho, Ciencias Políticas y Sociales', 'Enfermería', 'Ingeniería', 'Medicina',
  'Medicina Veterinaria y de Zootecnia', 'Odontología',
];

function useReturnTo() {
  const location = useLocation();
  return (location.state as { from?: string } | null)?.from ?? '/cartelera';
}

export function LoginPage() {
  const { login } = useSession();
  const navigate = useNavigate();
  const returnTo = useReturnTo();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const action = useAction(login);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if ((await action.run(email, password)).ok) navigate(returnTo, { replace: true });
  };
  const demo = async () => {
    if ((await action.run(DEMO_EMAIL, 'demo')).ok) navigate(returnTo, { replace: true });
  };

  return (
    <div className={`container ${s.page}`}>
      <form className={s.card} onSubmit={submit}>
        <h1 className={s.title}>Ingresar</h1>
        <TextField label="Correo institucional" type="email" autoComplete="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} placeholder="usuario@unal.edu.co" />
        <TextField label="Contraseña" type="password" autoComplete="current-password" required
          value={password} onChange={(e) => setPassword(e.target.value)} />
        {action.error ? <Notice tone="error">{action.error}</Notice> : null}
        <Button type="submit" tone="primary" block disabled={action.pending}>
          {action.pending ? 'Ingresando…' : 'Ingresar'}
        </Button>
        <p className={s.alt}>¿Primera vez? <Link to="/registro">Crea tu cuenta</Link></p>
        {usingMock ? (
          <div className={s.demo}>
            <p>Modo demostración: los datos viven en este navegador.</p>
            <Button tone="ghost" size="small" onClick={demo} disabled={action.pending}>Entrar como Valeria (demo)</Button>
          </div>
        ) : null}
      </form>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useSession();
  const { categories } = useCatalog();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', faculty: '' });
  const [interests, setInterests] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [touched, setTouched] = useState(false);
  const action = useAction(register);

  const errors = {
    fullName: form.fullName.trim().length < 3 ? 'Escribe tu nombre completo.' : undefined,
    email: !isInstitutionalEmail(form.email) ? 'Usa tu correo @unal.edu.co.' : undefined,
    password: form.password.length < 8 ? 'Usa al menos 8 caracteres.' : undefined,
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (hasErrors || !consent) return;
    const r = await action.run({
      fullName: form.fullName, institutionalEmail: form.email, password: form.password,
      faculty: form.faculty || undefined, interestCategoryIds: interests, consent,
    });
    if (r.ok) navigate('/cartelera', { replace: true });
  };

  return (
    <div className={`container ${s.page}`}>
      <form className={s.card} onSubmit={submit} noValidate>
        <h1 className={s.title}>Crea tu cuenta</h1>
        <p className={s.lede}>Una sola cuenta para pedir tutorías y, si quieres, darlas.</p>
        <TextField label="Nombre completo" autoComplete="name" value={form.fullName}
          error={touched ? errors.fullName : undefined}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        <TextField label="Correo institucional" type="email" autoComplete="email" value={form.email}
          placeholder="usuario@unal.edu.co" error={touched ? errors.email : undefined}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <TextField label="Contraseña" type="password" autoComplete="new-password" value={form.password}
          hint="Mínimo 8 caracteres." error={touched ? errors.password : undefined}
          onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <SelectField label="Facultad (opcional)" value={form.faculty}
          onChange={(e) => setForm({ ...form, faculty: e.target.value })}>
          <option value="">Prefiero no decirlo</option>
          {FACULTIES.map((f) => <option key={f}>{f}</option>)}
        </SelectField>

        <fieldset className={s.interests}>
          <legend>¿Qué te interesa?</legend>
          {categories.map((c) => (
            <label key={c.id} className={s.check}>
              <input type="checkbox" checked={interests.includes(c.id)}
                onChange={() => setInterests((xs) => (xs.includes(c.id) ? xs.filter((x) => x !== c.id) : [...xs, c.id]))} />
              <span>{c.name}</span>
            </label>
          ))}
        </fieldset>

        <label className={s.check}>
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>
            Autorizo el tratamiento de mis datos personales para usar la plataforma, según la Ley 1581 de 2012.
            Solo se comparten con las personas con quienes agende una tutoría.
          </span>
        </label>
        {touched && !consent ? <Notice tone="error">Para crear la cuenta necesitamos tu autorización.</Notice> : null}
        {action.error ? <Notice tone="error">{action.error}</Notice> : null}

        <Button type="submit" tone="primary" block disabled={action.pending}>
          {action.pending ? 'Creando cuenta…' : 'Crear cuenta'}
        </Button>
        <p className={s.alt}>¿Ya tienes cuenta? <Link to="/ingresar">Ingresa</Link></p>
      </form>
    </div>
  );
}
