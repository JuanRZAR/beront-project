from beront.shared.infrastructure.pg_call import require_record


class SqlPrizeRepository:
    def __init__(self, pg):
        self.pg = pg

    def settings(self):
        return require_record(self.pg.call("prizes_settings_get"))

    def save_settings(self, data):
        return self.pg.call("prizes_settings_save", data)

    def add_code(self, data):
        return self.pg.call("prizes_code_add", data)

    def code(self, identifier):
        return require_record(self.pg.call("prizes_code_get", {"id": identifier}))

    def find(self, code, *, lock=False):
        return self.pg.call("prizes_code_find", {"code": code, "lock": lock})

    def listing(self, filters):
        return self.pg.call("prizes_code_list", filters)

    def spin(self, data):
        return self.pg.call("prizes_code_spin", data)

    def claim(self, data):
        return self.pg.call("prizes_code_claim", data)
