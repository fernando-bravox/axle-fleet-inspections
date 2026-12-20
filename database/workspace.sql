CREATE TABLE IF NOT EXISTS axle_workspaces (visitor uuid, school text, state jsonb NOT NULL, PRIMARY KEY(visitor,school));
